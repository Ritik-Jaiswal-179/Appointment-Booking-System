package com.appointment.booking.service;

import com.appointment.booking.entity.Booking;
import com.appointment.booking.entity.NotificationLog;
import com.appointment.booking.enums.NotificationChannel;
import com.appointment.booking.enums.NotificationStatus;
import com.appointment.booking.enums.NotificationType;
import com.appointment.booking.notification.*;
import com.appointment.booking.repository.BookingRepository;
import com.appointment.booking.repository.NotificationLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final EmailSender               emailSender;
    private final SmsSender                 smsSender;
    private final WhatsAppSender            whatsAppSender;
    private final NotificationLogRepository notificationLogRepository;
    private final BookingRepository         bookingRepository;

    // ── Send booking confirmation (async — don't block booking response) ──────

    @Async
    public void sendBookingConfirmation(Booking booking) {
        log.info("Sending confirmation notifications for booking {}", booking.getBookingRef());
        List<NotificationLog> logs = buildConfirmationLogs(booking);
        sendAll(logs, booking);
    }

    // ── Send cancellation notification (async) ────────────────────────────────

    @Async
    public void sendCancellationNotification(Booking booking) {
        log.info("Sending cancellation notifications for booking {}", booking.getBookingRef());
        List<NotificationLog> logs = buildCancellationLogs(booking);
        sendAll(logs, booking);
    }

    // ── Schedule reminder notifications on booking creation ───────────────────

    @Transactional
    public void scheduleReminders(Booking booking) {
        int reminderMinutes = booking.getVendor().getReminderMinutes();
        LocalDateTime reminderTime = LocalDateTime.of(
                booking.getAppointmentDate(), booking.getStartTime())
                .minusMinutes(reminderMinutes);

        // Only schedule if reminder time is in the future
        if (reminderTime.isAfter(LocalDateTime.now())) {
            List<NotificationLog> reminderLogs = buildReminderLogs(booking, reminderTime);
            notificationLogRepository.saveAll(reminderLogs);
            log.info("Scheduled {} reminder(s) for booking {} at {}",
                    reminderLogs.size(), booking.getBookingRef(), reminderTime);
        }
    }

    // ── Reminder scheduler — runs every minute, checks for due reminders ──────

    @Scheduled(fixedDelay = 60_000)
    @Transactional
    public void processScheduledReminders() {
        List<NotificationLog> dueReminders = notificationLogRepository
                .findDueReminders(LocalDateTime.now());

        if (dueReminders.isEmpty()) return;

        log.info("Processing {} due reminders", dueReminders.size());

        for (NotificationLog log : dueReminders) {
            Booking booking = log.getBooking();

            // Skip if booking is no longer CONFIRMED
            if (booking.getStatus().name().equals("CONFIRMED")) {
                dispatchNotification(log, booking);
            } else {
                log.setStatus(NotificationStatus.FAILED);
                log.setErrorMessage("Booking is no longer CONFIRMED — skipped reminder");
                notificationLogRepository.save(log);
            }
        }
    }

    // ── Private: build log entries ────────────────────────────────────────────

    private List<NotificationLog> buildConfirmationLogs(Booking booking) {
        List<NotificationLog> logs = new ArrayList<>();

        // SMS — always send if phone available
        logs.add(NotificationLog.builder()
                .booking(booking)
                .type(NotificationType.BOOKING_CONFIRMATION)
                .channel(NotificationChannel.SMS)
                .recipient(booking.getCustomerPhone())
                .status(NotificationStatus.PENDING)
                .build());

        // WhatsApp — same number
        logs.add(NotificationLog.builder()
                .booking(booking)
                .type(NotificationType.BOOKING_CONFIRMATION)
                .channel(NotificationChannel.WHATSAPP)
                .recipient(booking.getCustomerPhone())
                .status(NotificationStatus.PENDING)
                .build());

        // Email — only if email provided
        if (booking.getCustomerEmail() != null && !booking.getCustomerEmail().isBlank()) {
            logs.add(NotificationLog.builder()
                    .booking(booking)
                    .type(NotificationType.BOOKING_CONFIRMATION)
                    .channel(NotificationChannel.EMAIL)
                    .recipient(booking.getCustomerEmail())
                    .status(NotificationStatus.PENDING)
                    .build());
        }

        return logs;
    }

    private List<NotificationLog> buildCancellationLogs(Booking booking) {
        List<NotificationLog> logs = new ArrayList<>();

        logs.add(NotificationLog.builder()
                .booking(booking)
                .type(NotificationType.CANCELLATION)
                .channel(NotificationChannel.SMS)
                .recipient(booking.getCustomerPhone())
                .status(NotificationStatus.PENDING)
                .build());

        logs.add(NotificationLog.builder()
                .booking(booking)
                .type(NotificationType.CANCELLATION)
                .channel(NotificationChannel.WHATSAPP)
                .recipient(booking.getCustomerPhone())
                .status(NotificationStatus.PENDING)
                .build());

        if (booking.getCustomerEmail() != null && !booking.getCustomerEmail().isBlank()) {
            logs.add(NotificationLog.builder()
                    .booking(booking)
                    .type(NotificationType.CANCELLATION)
                    .channel(NotificationChannel.EMAIL)
                    .recipient(booking.getCustomerEmail())
                    .status(NotificationStatus.PENDING)
                    .build());
        }

        return logs;
    }

    private List<NotificationLog> buildReminderLogs(Booking booking, LocalDateTime scheduledAt) {
        List<NotificationLog> logs = new ArrayList<>();

        logs.add(NotificationLog.builder()
                .booking(booking)
                .type(NotificationType.REMINDER)
                .channel(NotificationChannel.SMS)
                .recipient(booking.getCustomerPhone())
                .status(NotificationStatus.PENDING)
                .scheduledAt(scheduledAt)
                .build());

        logs.add(NotificationLog.builder()
                .booking(booking)
                .type(NotificationType.REMINDER)
                .channel(NotificationChannel.WHATSAPP)
                .recipient(booking.getCustomerPhone())
                .status(NotificationStatus.PENDING)
                .scheduledAt(scheduledAt)
                .build());

        if (booking.getCustomerEmail() != null && !booking.getCustomerEmail().isBlank()) {
            logs.add(NotificationLog.builder()
                    .booking(booking)
                    .type(NotificationType.REMINDER)
                    .channel(NotificationChannel.EMAIL)
                    .recipient(booking.getCustomerEmail())
                    .status(NotificationStatus.PENDING)
                    .scheduledAt(scheduledAt)
                    .build());
        }

        return logs;
    }

    // ── Private: dispatch and log ─────────────────────────────────────────────

    private void sendAll(List<NotificationLog> logs, Booking booking) {
        List<NotificationLog> saved = notificationLogRepository.saveAll(logs);
        saved.forEach(logEntry -> dispatchNotification(logEntry, booking));
    }

    private void dispatchNotification(NotificationLog logEntry, Booking booking) {
        try {
            NotificationRequest request = buildRequest(logEntry, booking);
            getsender(logEntry.getChannel()).send(request);
            logEntry.setStatus(NotificationStatus.SENT);
            logEntry.setSentAt(LocalDateTime.now());
        } catch (Exception e) {
            log.error("Failed to send {} via {} for booking {}: {}",
                    logEntry.getType(), logEntry.getChannel(),
                    booking.getBookingRef(), e.getMessage());
            logEntry.setStatus(NotificationStatus.FAILED);
            logEntry.setErrorMessage(e.getMessage());
        } finally {
            notificationLogRepository.save(logEntry);
        }
    }

    private NotificationRequest buildRequest(NotificationLog logEntry, Booking booking) {
        String message;
        String subject = null;

        boolean isEmail = logEntry.getChannel() == NotificationChannel.EMAIL;

        switch (logEntry.getType()) {
            case BOOKING_CONFIRMATION -> {
                message = isEmail
                        ? NotificationTemplates.confirmationEmail(booking)
                        : NotificationTemplates.confirmationSms(booking);
                subject = NotificationTemplates.confirmationSubject(booking);
            }
            case REMINDER -> {
                message = isEmail
                        ? NotificationTemplates.reminderEmail(booking)
                        : NotificationTemplates.reminderSms(booking);
                subject = NotificationTemplates.reminderSubject(booking);
            }
            case CANCELLATION -> {
                message = isEmail
                        ? NotificationTemplates.cancellationEmail(booking)
                        : NotificationTemplates.cancellationSms(booking);
                subject = NotificationTemplates.cancellationSubject(booking);
            }
            default -> throw new IllegalArgumentException("Unknown notification type: " + logEntry.getType());
        }

        return NotificationRequest.builder()
                .bookingId(booking.getId())
                .type(logEntry.getType())
                .channel(logEntry.getChannel())
                .recipient(logEntry.getRecipient())
                .subject(subject)
                .message(message)
                .build();
    }

    private NotificationSender getsender(NotificationChannel channel) {
        return switch (channel) {
            case EMAIL    -> emailSender;
            case SMS      -> smsSender;
            case WHATSAPP -> whatsAppSender;
        };
    }
}
