package com.appointment.booking.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import com.appointment.booking.dto.request.VendorApprovalRequest;
import com.appointment.booking.dto.response.ApiResponse;
import com.appointment.booking.dto.response.VendorDetailResponse;
import com.appointment.booking.dto.response.VendorSummaryResponse;
import com.appointment.booking.enums.VendorStatus;
import com.appointment.booking.security.AuthenticatedUser;
import com.appointment.booking.service.AdminVendorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Admin - Vendor Management", description = "Admin operations: approve, reject, stop, start vendors")
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@RestController
public class AdminVendorController {

    private final AdminVendorService adminVendorService;

    /**
     * GET /api/admin/vendors
     * Get all vendors (optional ?status= filter)
     */
    @GetMapping("/vendors")
    public ResponseEntity<ApiResponse<List<VendorSummaryResponse>>> getAllVendors(
            @RequestParam(required = false) VendorStatus status) {

        List<VendorSummaryResponse> vendors = status != null
                ? adminVendorService.getVendorsByStatus(status)
                : adminVendorService.getAllVendors();

        return ResponseEntity.ok(ApiResponse.success(vendors));
    }

    /**
     * GET /api/admin/vendors/{vendorId}
     * Get full vendor detail
     */
    @GetMapping("/vendors/{vendorId}")
    public ResponseEntity<ApiResponse<VendorDetailResponse>> getVendorDetail(@PathVariable Long vendorId) {
        return ResponseEntity.ok(ApiResponse.success(adminVendorService.getVendorDetail(vendorId)));
    }

    /**
     * POST /api/admin/vendors/{vendorId}/approve
     * Approve or reject a pending vendor
     */
    @PostMapping("/vendors/{vendorId}/approve")
    public ResponseEntity<ApiResponse<VendorSummaryResponse>> approveOrReject(
            @PathVariable Long vendorId,
            @AuthenticationPrincipal AuthenticatedUser admin,
            @Valid @RequestBody VendorApprovalRequest request) {

        VendorSummaryResponse response = adminVendorService.approveOrRejectVendor(
                vendorId, admin.getId(), request);

        String message = request.getApproved()
                ? "Vendor approved successfully"
                : "Vendor rejected successfully";

        return ResponseEntity.ok(ApiResponse.success(message, response));
    }

    /**
     * POST /api/admin/vendors/{vendorId}/stop
     * Temporarily stop a vendor's business
     */
    @PostMapping("/vendors/{vendorId}/stop")
    public ResponseEntity<ApiResponse<VendorSummaryResponse>> stopVendor(@PathVariable Long vendorId) {
        VendorSummaryResponse response = adminVendorService.stopVendor(vendorId);
        return ResponseEntity.ok(ApiResponse.success("Vendor business stopped successfully", response));
    }

    /**
     * POST /api/admin/vendors/{vendorId}/start
     * Restart a stopped vendor's business
     */
    @PostMapping("/vendors/{vendorId}/start")
    public ResponseEntity<ApiResponse<VendorSummaryResponse>> startVendor(@PathVariable Long vendorId) {
        VendorSummaryResponse response = adminVendorService.startVendor(vendorId);
        return ResponseEntity.ok(ApiResponse.success("Vendor business restarted successfully", response));
    }
}
