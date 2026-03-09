package com.appointment.booking.service;

import com.appointment.booking.dto.response.CustomerBookingResponse;
import com.appointment.booking.entity.Booking;
import com.appointment.booking.enums.BookingStatus;
import com.appointment.booking.exception.BadRequestException;
import com.appointment.booking.exception.ResourceNotFoundException;
import com.appointment.booking.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class CustomerBookingService {

    private static final int CANCELLATION_CUTOFF_MINUTES = 15;

    private final BookingRepository  bookingRepository;
    private final NotificationService notificationService;

    // ── Track booking ─────────────────────────────────────────────────────────

    public CustomerBookingResponse trackBooking(String bookingRef, String phone) {
        Booking booking = findBooking(bookingRef, phone);
        return buildResponse(booking);
    }

    // ── Validate booking ref exists (lightweight check for tracking page load) ─

    public boolean validateBookingRef(String bookingRef) {
        return bookingRepository.findByBookingRef(bookingRef).isPresent();
    }

    // ── Cancel booking ────────────────────────────────────────────────────────

    @Transactional
    public CustomerBookingResponse cancelBooking(String bookingRef, String phone) {
        Booking booking = findBooking(bookingRef, phone);

        // Only CONFIRMED bookings can be cancelled
        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new BadRequestException(
                    "This booking cannot be cancelled. Current status: " + booking.getStatus());
        }

        // Enforce 15-minute cutoff
        LocalDateTime appointmentDateTime = LocalDateTime.of(
                booking.getAppointmentDate(), booking.getStartTime());
        LocalDateTime cutoff = appointmentDateTime.minusMinutes(CANCELLATION_CUTOFF_MINUTES);

        if (LocalDateTime.now().isAfter(cutoff)) {
            throw new BadRequestException(
                    "Cancellation is not allowed within " + CANCELLATION_CUTOFF_MINUTES +
                    " minutes of the appointment time.");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancelledAt(LocalDateTime.now());
        bookingRepository.save(booking);

        // Send cancellation notification (async)
        notificationService.sendCancellationNotification(booking);

        log.info("Customer cancelled booking: {}", bookingRef);
        return buildResponse(booking);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private Booking findBooking(String bookingRef, String phone) {
        return bookingRepository.findByBookingRefAndCustomerPhone(bookingRef, phone)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No booking found with this reference and phone number. " +
                        "Please check your details and try again."));
    }

    /**
     * Build the customer response including cancellability status and message.
     */
    private CustomerBookingResponse buildResponse(Booking booking) {
        boolean cancellable = false;
        String cancellationMessage;

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            cancellationMessage = "This booking has status: " + booking.getStatus() +
                    " and cannot be cancelled.";

        } else if (booking.getAppointmentDate().isBefore(LocalDate.now())) {
            cancellationMessage = "This appointment has already passed.";

        } else {
            LocalDateTime appointmentDateTime = LocalDateTime.of(
                    booking.getAppointmentDate(), booking.getStartTime());
            LocalDateTime cutoff = appointmentDateTime.minusMinutes(CANCELLATION_CUTOFF_MINUTES);

            if (LocalDateTime.now().isAfter(cutoff)) {
                cancellationMessage = "Cancellation window has passed. " +
                        "Cancellation must be made at least " +
                        CANCELLATION_CUTOFF_MINUTES + " minutes before the appointment.";
            } else {
                cancellable = true;
                cancellationMessage = "You can cancel this booking until " +
                        cutoff.toLocalTime() + " on " + cutoff.toLocalDate() + ".";
            }
        }

        return CustomerBookingResponse.from(booking, cancellable, cancellationMessage);
    }
}
