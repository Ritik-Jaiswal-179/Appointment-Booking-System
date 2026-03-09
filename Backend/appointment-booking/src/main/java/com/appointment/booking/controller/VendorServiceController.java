package com.appointment.booking.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import com.appointment.booking.dto.request.CreateServiceRequest;
import com.appointment.booking.dto.request.UpdateServiceRequest;
import com.appointment.booking.dto.response.ApiResponse;
import com.appointment.booking.dto.response.ServiceResponse;
import com.appointment.booking.security.AuthenticatedUser;
import com.appointment.booking.service.VendorServiceManager;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Vendor - Services", description = "Vendor service catalog management")
@RestController
@RequestMapping("/api/vendor/services")
@RequiredArgsConstructor
public class VendorServiceController {

    private final VendorServiceManager vendorServiceManager;

    /**
     * GET /api/vendor/services
     * List all services (including inactive) for logged-in vendor
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<ServiceResponse>>> getAllServices(
            @AuthenticationPrincipal AuthenticatedUser vendor) {

        return ResponseEntity.ok(ApiResponse.success(
                vendorServiceManager.getAllServices(vendor.getId())));
    }

    /**
     * GET /api/vendor/services/{serviceId}
     * Get single service detail
     */
    @GetMapping("/{serviceId}")
    public ResponseEntity<ApiResponse<ServiceResponse>> getService(
            @AuthenticationPrincipal AuthenticatedUser vendor,
            @PathVariable Long serviceId) {

        return ResponseEntity.ok(ApiResponse.success(
                vendorServiceManager.getService(vendor.getId(), serviceId)));
    }

    /**
     * POST /api/vendor/services
     * Create a new service
     */
    @PostMapping
    public ResponseEntity<ApiResponse<ServiceResponse>> createService(
            @AuthenticationPrincipal AuthenticatedUser vendor,
            @Valid @RequestBody CreateServiceRequest request) {

        ServiceResponse response = vendorServiceManager.createService(vendor.getId(), request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Service created successfully", response));
    }

    /**
     * PUT /api/vendor/services/{serviceId}
     * Update an existing service
     */
    @PutMapping("/{serviceId}")
    public ResponseEntity<ApiResponse<ServiceResponse>> updateService(
            @AuthenticationPrincipal AuthenticatedUser vendor,
            @PathVariable Long serviceId,
            @Valid @RequestBody UpdateServiceRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
                "Service updated successfully",
                vendorServiceManager.updateService(vendor.getId(), serviceId, request)));
    }

    /**
     * DELETE /api/vendor/services/{serviceId}
     * Soft delete — deactivate service (historical bookings preserved)
     */
    @DeleteMapping("/{serviceId}")
    public ResponseEntity<ApiResponse<ServiceResponse>> deactivateService(
            @AuthenticationPrincipal AuthenticatedUser vendor,
            @PathVariable Long serviceId) {

        return ResponseEntity.ok(ApiResponse.success(
                "Service deactivated successfully",
                vendorServiceManager.deactivateService(vendor.getId(), serviceId)));
    }

    /**
     * POST /api/vendor/services/{serviceId}/reactivate
     * Reactivate a previously deactivated service
     */
    @PostMapping("/{serviceId}/reactivate")
    public ResponseEntity<ApiResponse<ServiceResponse>> reactivateService(
            @AuthenticationPrincipal AuthenticatedUser vendor,
            @PathVariable Long serviceId) {

        return ResponseEntity.ok(ApiResponse.success(
                "Service reactivated successfully",
                vendorServiceManager.reactivateService(vendor.getId(), serviceId)));
    }
}
