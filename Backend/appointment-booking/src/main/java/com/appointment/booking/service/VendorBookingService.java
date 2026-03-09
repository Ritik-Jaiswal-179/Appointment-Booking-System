package com.appointment.booking.service;

import com.appointment.booking.dto.request.BookingFilterRequest;
import com.appointment.booking.dto.request.UpdateBookingStatusRequest;
import com.appointment.booking.dto.response.BookingResponse;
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
import java.time.LocalTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class VendorBookingService {

    private static final int CANCELLATION_CUTOFF_MINUTES = 15;

    private final BookingRepository   bookingRepository;
    private final NotificationService notificationService;

    // ── Get bookings with filters ─────────────────────────────────────────────

    public List<BookingResponse> getBookings(Long vendorId, BookingFilterRequest filter) {
        LocalDate fromDate = filter.getFromDate();
        LocalDate toDate   = filter.getToDate();

        // If single date provided, use it as both from and to
        if (filter.getDate() != null) {
            fromDate = filter.getDate();
            toDate   = filter.getDate();
        }

        return bookingRepository.findByVendorIdWithFilters(
                vendorId, fromDate, toDate, filter.getStatus(), filter.getCustomerPhone())
                .stream()
                .map(BookingResponse::from)
                .toList();
    }

    // ── Get today's bookings ──────────────────────────────────────────────────

    public List<BookingResponse> getTodaysBookings(Long vendorId) {
        return bookingRepository
                .findByVendorIdAndAppointmentDate(vendorId, LocalDate.now())
                .stream()
                .map(BookingResponse::from)
                .toList();
    }

    // ── Get single booking ────────────────────────────────────────────────────

    public BookingResponse getBooking(Long vendorId, Long bookingId) {
        Booking booking = findBookingForVendor(bookingId, vendorId);
        return BookingResponse.from(booking);
    }

    // ── Update booking status ─────────────────────────────────────────────────

    @Transactional
    public BookingResponse updateBookingStatus(Long vendorId, Long bookingId,
                                                UpdateBookingStatusRequest request) {
        Booking booking = findBookingForVendor(bookingId, vendorId);

        validateStatusTransition(booking, request.getStatus());

        switch (request.getStatus()) {

            case COMPLETED -> {
                booking.setStatus(BookingStatus.COMPLETED);
                booking.setCompletedAt(LocalDateTime.now());
            }

            case NO_SHOW -> {
                booking.setStatus(BookingStatus.NO_SHOW);
            }

            case CANCELLED -> {
                // Vendor cancellation — no 15-min restriction (vendor can cancel anytime)
                booking.setStatus(BookingStatus.CANCELLED);
                booking.setCancelledAt(LocalDateTime.now());
                booking.setCancellationReason(request.getCancellationReason() != null
                        ? request.getCancellationReason()
                        : "Cancelled by vendor");
            }

            default -> throw new BadRequestException(
                    "Vendors can only set status to COMPLETED, NO_SHOW, or CANCELLED");
        }

        Booking saved = bookingRepository.save(booking);

        // Send cancellation notification if vendor cancelled
        if (request.getStatus() == BookingStatus.CANCELLED) {
            notificationService.sendCancellationNotification(saved);
        }

        log.info("Booking {} status updated to {} by vendor {}", bookingId, request.getStatus(), vendorId);
        return BookingResponse.from(saved);
    }

    // ── Validate status transitions ───────────────────────────────────────────

    private void validateStatusTransition(Booking booking, BookingStatus newStatus) {
        BookingStatus current = booking.getStatus();

        // Only CONFIRMED bookings can be updated
        if (current != BookingStatus.CONFIRMED) {
            throw new BadRequestException(
                    "Cannot update a booking that is already " + current +
                    ". Only CONFIRMED bookings can be updated.");
        }

        // COMPLETED and NO_SHOW only make sense for past/current appointments
        if (newStatus == BookingStatus.COMPLETED || newStatus == BookingStatus.NO_SHOW) {
            LocalDateTime appointmentDateTime = LocalDateTime.of(
                    booking.getAppointmentDate(), booking.getStartTime());

            if (LocalDateTime.now().isBefore(appointmentDateTime)) {
                throw new BadRequestException(
                        "Cannot mark a booking as " + newStatus +
                        " before the appointment time has passed.");
            }
        }

        // Vendor cannot set status back to CONFIRMED
        if (newStatus == BookingStatus.CONFIRMED) {
            throw new BadRequestException("Cannot set status back to CONFIRMED.");
        }
    }

    // ── Helper ────────────────────────────────────────────────────────────────

    private Booking findBookingForVendor(Long bookingId, Long vendorId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Booking not found with id: " + bookingId));

        if (!booking.getVendor().getId().equals(vendorId)) {
            throw new ResourceNotFoundException("Booking not found with id: " + bookingId);
        }

        return booking;
    }
}
