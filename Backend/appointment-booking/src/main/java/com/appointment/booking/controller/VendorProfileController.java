package com.appointment.booking.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import com.appointment.booking.dto.request.BlackoutDateRequest;
import com.appointment.booking.dto.request.UpdateBusinessProfileRequest;
import com.appointment.booking.dto.request.WorkingHoursRequest;
import com.appointment.booking.dto.response.ApiResponse;
import com.appointment.booking.dto.response.VendorDetailResponse;
import com.appointment.booking.entity.VendorBlackoutDate;
import com.appointment.booking.security.AuthenticatedUser;
import com.appointment.booking.service.VendorProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@Tag(name = "Vendor - Profile", description = "Vendor profile, working hours, blackout dates and QR code")
@RestController
@RequestMapping("/api/vendor")
@RequiredArgsConstructor
public class VendorProfileController {

    private final VendorProfileService vendorProfileService;

    /**
     * GET /api/vendor/profile
     * Get logged-in vendor's own profile
     */
    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<VendorDetailResponse>> getMyProfile(
            @AuthenticationPrincipal AuthenticatedUser vendor) {

        return ResponseEntity.ok(ApiResponse.success(
                vendorProfileService.getMyProfile(vendor.getId())));
    }

    /**
     * PUT /api/vendor/profile
     * Update business profile and booking config
     */
    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<VendorDetailResponse>> updateProfile(
            @AuthenticationPrincipal AuthenticatedUser vendor,
            @Valid @RequestBody UpdateBusinessProfileRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
                "Profile updated successfully",
                vendorProfileService.updateProfile(vendor.getId(), request)));
    }

    /**
     * PUT /api/vendor/working-hours
     * Set working hours for the week (replaces existing schedule)
     */
    @PutMapping("/working-hours")
    public ResponseEntity<ApiResponse<VendorDetailResponse>> updateWorkingHours(
            @AuthenticationPrincipal AuthenticatedUser vendor,
            @Valid @RequestBody WorkingHoursRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
                "Working hours updated successfully",
                vendorProfileService.updateWorkingHours(vendor.getId(), request)));
    }

    /**
     * GET /api/vendor/blackout-dates
     * Get all blackout dates for this vendor
     */
    @GetMapping("/blackout-dates")
    public ResponseEntity<ApiResponse<List<VendorBlackoutDate>>> getBlackoutDates(
            @AuthenticationPrincipal AuthenticatedUser vendor) {

        return ResponseEntity.ok(ApiResponse.success(
                vendorProfileService.getBlackoutDates(vendor.getId())));
    }

    /**
     * POST /api/vendor/blackout-dates
     * Add a new blackout date
     */
    @PostMapping("/blackout-dates")
    public ResponseEntity<ApiResponse<String>> addBlackoutDate(
            @AuthenticationPrincipal AuthenticatedUser vendor,
            @Valid @RequestBody BlackoutDateRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
                "Blackout date added successfully",
                vendorProfileService.addBlackoutDate(vendor.getId(), request)));
    }

    /**
     * DELETE /api/vendor/blackout-dates/{date}
     * Remove a blackout date (e.g. /api/vendor/blackout-dates/2024-12-25)
     */
    @DeleteMapping("/blackout-dates/{date}")
    public ResponseEntity<ApiResponse<Void>> removeBlackoutDate(
            @AuthenticationPrincipal AuthenticatedUser vendor,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {

        vendorProfileService.removeBlackoutDate(vendor.getId(), date);
        return ResponseEntity.ok(ApiResponse.success("Blackout date removed successfully"));
    }

    /**
     * POST /api/vendor/qr-code
     * Generate / regenerate QR code for this vendor
     */
    @PostMapping("/qr-code")
    public ResponseEntity<ApiResponse<VendorDetailResponse>> generateQrCode(
            @AuthenticationPrincipal AuthenticatedUser vendor) {

        return ResponseEntity.ok(ApiResponse.success(
                "QR code generated successfully",
                vendorProfileService.generateQrCode(vendor.getId())));
    }
}
