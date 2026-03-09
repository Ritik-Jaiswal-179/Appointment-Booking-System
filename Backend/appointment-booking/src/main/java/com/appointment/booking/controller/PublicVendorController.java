package com.appointment.booking.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import com.appointment.booking.dto.response.ApiResponse;
import com.appointment.booking.dto.response.ServiceResponse;
import com.appointment.booking.dto.response.VendorDetailResponse;
import com.appointment.booking.entity.Vendor;
import com.appointment.booking.enums.VendorStatus;
import com.appointment.booking.exception.ResourceNotFoundException;
import com.appointment.booking.exception.VendorNotActiveException;
import com.appointment.booking.repository.VendorRepository;
import com.appointment.booking.service.VendorServiceManager;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Public - Vendor", description = "Public vendor page and services (no auth required)")
@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicVendorController {

    private final VendorRepository     vendorRepository;
    private final VendorServiceManager vendorServiceManager;

    @Value("${app.base-url:http://localhost:8080}")
    private String baseUrl;

    /**
     * GET /api/public/vendors/{slug}
     * Load vendor public page by slug (used when customer opens booking URL or scans QR)
     */
    @GetMapping("/vendors/{slug}")
    public ResponseEntity<ApiResponse<VendorDetailResponse>> getVendorBySlug(
            @PathVariable String slug) {

        Vendor vendor = vendorRepository.findByPublicSlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found"));

        if (vendor.getStatus() == VendorStatus.STOPPED) {
            throw new VendorNotActiveException(
                    "This business is temporarily unavailable. " +
                    "Please contact the vendor directly" +
                    (vendor.getBusinessPhone() != null ? " at " + vendor.getBusinessPhone() : "") + ".");
        }

        if (vendor.getStatus() != VendorStatus.ACTIVE) {
            throw new ResourceNotFoundException("Vendor not found");
        }

        return ResponseEntity.ok(ApiResponse.success(VendorDetailResponse.from(vendor, baseUrl)));
    }

    /**
     * GET /api/public/vendors/{slug}/services
     * List all active services for a vendor (shown on booking page)
     */
    @GetMapping("/vendors/{slug}/services")
    public ResponseEntity<ApiResponse<List<ServiceResponse>>> getVendorServices(
            @PathVariable String slug) {

        Vendor vendor = vendorRepository.findByPublicSlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found"));

        if (vendor.getStatus() == VendorStatus.STOPPED) {
            throw new VendorNotActiveException(
                    "This business is temporarily unavailable. " +
                    "Please contact the vendor directly" +
                    (vendor.getBusinessPhone() != null ? " at " + vendor.getBusinessPhone() : "") + ".");
        }

        if (vendor.getStatus() != VendorStatus.ACTIVE) {
            throw new ResourceNotFoundException("Vendor not found");
        }

        List<ServiceResponse> services = vendorServiceManager.getActiveServices(vendor.getId());
        return ResponseEntity.ok(ApiResponse.success(services));
    }
}
