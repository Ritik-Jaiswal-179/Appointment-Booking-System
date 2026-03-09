package com.appointment.booking.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import com.appointment.booking.dto.request.CreateBookingRequest;
import com.appointment.booking.dto.response.ApiResponse;
import com.appointment.booking.dto.response.BookingResponse;
import com.appointment.booking.dto.response.CustomerBookingResponse;
import com.appointment.booking.dto.response.SlotResponse;
import com.appointment.booking.entity.Vendor;
import com.appointment.booking.exception.ResourceNotFoundException;
import com.appointment.booking.repository.VendorRepository;
import com.appointment.booking.service.BookingService;
import com.appointment.booking.service.CustomerBookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@Tag(name = "Public - Booking", description = "Public booking flow: slots, create, track, cancel (no auth required)")
@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicBookingController {

    private final BookingService         bookingService;
    private final CustomerBookingService customerBookingService;
    private final VendorRepository       vendorRepository;

    /**
     * GET /api/public/vendors/{slug}/slots?date=2024-03-15&serviceIds=1,2
     * Get available slots for a vendor on a specific date
     */
    @GetMapping("/vendors/{slug}/slots")
    public ResponseEntity<ApiResponse<List<SlotResponse>>> getAvailableSlots(
            @PathVariable String slug,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam List<Long> serviceIds) {

        Long vendorId = resolveVendorId(slug);
        List<SlotResponse> slots = bookingService.getAvailableSlots(vendorId, date, serviceIds);
        return ResponseEntity.ok(ApiResponse.success(slots));
    }

    /**
     * POST /api/public/vendors/{slug}/bookings
     * Create a new booking (no auth required)
     */
    @PostMapping("/vendors/{slug}/bookings")
    public ResponseEntity<ApiResponse<BookingResponse>> createBooking(
            @PathVariable String slug,
            @Valid @RequestBody CreateBookingRequest request) {

        Long vendorId = resolveVendorId(slug);
        BookingResponse response = bookingService.createBooking(vendorId, request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Booking confirmed successfully", response));
    }

    /**
     * GET /api/public/bookings/validate?ref=BK-20240315-A3X9K
     * Lightweight check — does this booking ref exist?
     * Used by frontend to validate ref before asking for phone number
     * 📁 Public (No Auth) → Booking → Validate Booking Ref
     */
    @GetMapping("/bookings/validate")
    public ResponseEntity<ApiResponse<Boolean>> validateBookingRef(@RequestParam String ref) {
        boolean exists = customerBookingService.validateBookingRef(ref);
        if (!exists) {
            throw new ResourceNotFoundException("No booking found with reference: " + ref);
        }
        return ResponseEntity.ok(ApiResponse.success("Booking ref is valid", true));
    }

    /**
     * GET /api/public/bookings/track?ref=BK-20240315-A3X9K&phone=9876543210
     * Customer self-service booking tracking (no auth)
     * 📁 Public (No Auth) → Booking → Track Booking
     */
    @GetMapping("/bookings/track")
    public ResponseEntity<ApiResponse<CustomerBookingResponse>> trackBooking(
            @RequestParam String ref,
            @RequestParam String phone) {

        return ResponseEntity.ok(ApiResponse.success(
                customerBookingService.trackBooking(ref, phone)));
    }

    /**
     * POST /api/public/bookings/cancel?ref=BK-20240315-A3X9K&phone=9876543210
     * Customer cancels their own booking (no auth, uses ref + phone as identity)
     * 📁 Public (No Auth) → Booking → Cancel Booking
     */
    @PostMapping("/bookings/cancel")
    public ResponseEntity<ApiResponse<CustomerBookingResponse>> cancelBooking(
            @RequestParam String ref,
            @RequestParam String phone) {

        return ResponseEntity.ok(ApiResponse.success(
                "Booking cancelled successfully",
                customerBookingService.cancelBooking(ref, phone)));
    }

    // ── Helper ────────────────────────────────────────────────────────────────

    private Long resolveVendorId(String slug) {
        Vendor vendor = vendorRepository.findByPublicSlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found"));
        return vendor.getId();
    }
}
