package com.appointment.booking.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import com.appointment.booking.dto.request.BookingFilterRequest;
import com.appointment.booking.dto.request.UpdateBookingStatusRequest;
import com.appointment.booking.dto.response.ApiResponse;
import com.appointment.booking.dto.response.BookingResponse;
import com.appointment.booking.security.AuthenticatedUser;
import com.appointment.booking.service.VendorBookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Vendor - Bookings", description = "Vendor views and manages their bookings")
@RestController
@RequestMapping("/api/vendor/bookings")
@RequiredArgsConstructor
public class VendorBookingController {

    private final VendorBookingService vendorBookingService;

    /**
     * GET /api/vendor/bookings/today
     * Get all bookings for today
     * 📁 Vendor Booking Management → Today's Bookings
     */
    @GetMapping("/today")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getTodaysBookings(
            @AuthenticationPrincipal AuthenticatedUser vendor) {

        return ResponseEntity.ok(ApiResponse.success(
                vendorBookingService.getTodaysBookings(vendor.getId())));
    }

    /**
     * GET /api/vendor/bookings?date=&fromDate=&toDate=&status=&customerPhone=
     * Get bookings with optional filters
     * 📁 Vendor Booking Management → Get All Bookings
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getBookings(
            @AuthenticationPrincipal AuthenticatedUser vendor,
            @ModelAttribute BookingFilterRequest filter) {

        return ResponseEntity.ok(ApiResponse.success(
                vendorBookingService.getBookings(vendor.getId(), filter)));
    }

    /**
     * GET /api/vendor/bookings/{bookingId}
     * Get single booking detail
     * 📁 Vendor Booking Management → Get Booking by ID
     */
    @GetMapping("/{bookingId}")
    public ResponseEntity<ApiResponse<BookingResponse>> getBooking(
            @AuthenticationPrincipal AuthenticatedUser vendor,
            @PathVariable Long bookingId) {

        return ResponseEntity.ok(ApiResponse.success(
                vendorBookingService.getBooking(vendor.getId(), bookingId)));
    }

    /**
     * PATCH /api/vendor/bookings/{bookingId}/status
     * Update booking status — COMPLETED, NO_SHOW, CANCELLED
     * 📁 Vendor Booking Management → Update Booking Status
     */
    @PatchMapping("/{bookingId}/status")
    public ResponseEntity<ApiResponse<BookingResponse>> updateBookingStatus(
            @AuthenticationPrincipal AuthenticatedUser vendor,
            @PathVariable Long bookingId,
            @Valid @RequestBody UpdateBookingStatusRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
                "Booking status updated successfully",
                vendorBookingService.updateBookingStatus(vendor.getId(), bookingId, request)));
    }

    /**
     * PATCH /api/vendor/bookings/{bookingId}/complete
     * Shortcut — mark booking as COMPLETED
     * 📁 Vendor Booking Management → Mark as Completed
     */
    @PatchMapping("/{bookingId}/complete")
    public ResponseEntity<ApiResponse<BookingResponse>> markCompleted(
            @AuthenticationPrincipal AuthenticatedUser vendor,
            @PathVariable Long bookingId) {

        UpdateBookingStatusRequest req = new UpdateBookingStatusRequest();
        req.setStatus(com.appointment.booking.enums.BookingStatus.COMPLETED);
        return ResponseEntity.ok(ApiResponse.success(
                "Booking marked as completed",
                vendorBookingService.updateBookingStatus(vendor.getId(), bookingId, req)));
    }

    /**
     * PATCH /api/vendor/bookings/{bookingId}/no-show
     * Shortcut — mark booking as NO_SHOW
     * 📁 Vendor Booking Management → Mark as No-Show
     */
    @PatchMapping("/{bookingId}/no-show")
    public ResponseEntity<ApiResponse<BookingResponse>> markNoShow(
            @AuthenticationPrincipal AuthenticatedUser vendor,
            @PathVariable Long bookingId) {

        UpdateBookingStatusRequest req = new UpdateBookingStatusRequest();
        req.setStatus(com.appointment.booking.enums.BookingStatus.NO_SHOW);
        return ResponseEntity.ok(ApiResponse.success(
                "Booking marked as no-show",
                vendorBookingService.updateBookingStatus(vendor.getId(), bookingId, req)));
    }

    /**
     * PATCH /api/vendor/bookings/{bookingId}/cancel
     * Shortcut — vendor cancels a booking
     * 📁 Vendor Booking Management → Cancel Booking (Vendor)
     */
    @PatchMapping("/{bookingId}/cancel")
    public ResponseEntity<ApiResponse<BookingResponse>> cancelBooking(
            @AuthenticationPrincipal AuthenticatedUser vendor,
            @PathVariable Long bookingId,
            @RequestParam(required = false) String reason) {

        UpdateBookingStatusRequest req = new UpdateBookingStatusRequest();
        req.setStatus(com.appointment.booking.enums.BookingStatus.CANCELLED);
        req.setCancellationReason(reason);
        return ResponseEntity.ok(ApiResponse.success(
                "Booking cancelled successfully",
                vendorBookingService.updateBookingStatus(vendor.getId(), bookingId, req)));
    }
}
