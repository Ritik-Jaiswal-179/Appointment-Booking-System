package com.appointment.booking.service;

import com.appointment.booking.dto.request.VendorApprovalRequest;
import com.appointment.booking.dto.response.VendorDetailResponse;
import com.appointment.booking.dto.response.VendorSummaryResponse;
import com.appointment.booking.entity.Admin;
import com.appointment.booking.entity.Vendor;
import com.appointment.booking.enums.VendorStatus;
import com.appointment.booking.exception.BadRequestException;
import com.appointment.booking.exception.ResourceNotFoundException;
import com.appointment.booking.repository.AdminRepository;
import com.appointment.booking.repository.VendorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminVendorService {

    private final VendorRepository vendorRepository;
    private final AdminRepository  adminRepository;

    @Value("${app.base-url:http://localhost:8080}")
    private String baseUrl;

    // ── Get all vendors ───────────────────────────────────────────────────────

    public List<VendorSummaryResponse> getAllVendors() {
        return vendorRepository.findAll().stream()
                .map(VendorSummaryResponse::from)
                .toList();
    }

    public List<VendorSummaryResponse> getVendorsByStatus(VendorStatus status) {
        return vendorRepository.findByStatus(status).stream()
                .map(VendorSummaryResponse::from)
                .toList();
    }

    // ── Get vendor detail ─────────────────────────────────────────────────────

    public VendorDetailResponse getVendorDetail(Long vendorId) {
        Vendor vendor = findVendor(vendorId);
        return VendorDetailResponse.from(vendor, baseUrl);
    }

    // ── Approve / Reject ──────────────────────────────────────────────────────

    @Transactional
    public VendorSummaryResponse approveOrRejectVendor(Long vendorId, Long adminId,
                                                        VendorApprovalRequest request) {
        Vendor vendor = findVendor(vendorId);
        Admin  admin  = adminRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));

        if (vendor.getStatus() != VendorStatus.PENDING) {
            throw new BadRequestException("Only PENDING vendors can be approved or rejected. Current status: "
                    + vendor.getStatus());
        }

        if (request.getApproved()) {
            vendor.setStatus(VendorStatus.ACTIVE);
            vendor.setApprovedAt(LocalDateTime.now());
            vendor.setApprovedBy(admin);
            vendor.setRejectionReason(null);
        } else {
            if (request.getRejectionReason() == null || request.getRejectionReason().isBlank()) {
                throw new BadRequestException("Rejection reason is required when rejecting a vendor");
            }
            vendor.setStatus(VendorStatus.REJECTED);
            vendor.setRejectionReason(request.getRejectionReason());
        }

        vendorRepository.save(vendor);
        return VendorSummaryResponse.from(vendor);
    }

    // ── Stop / Start business ─────────────────────────────────────────────────

    @Transactional
    public VendorSummaryResponse stopVendor(Long vendorId) {
        Vendor vendor = findVendor(vendorId);

        if (vendor.getStatus() != VendorStatus.ACTIVE) {
            throw new BadRequestException("Only ACTIVE vendors can be stopped. Current status: "
                    + vendor.getStatus());
        }

        vendor.setStatus(VendorStatus.STOPPED);
        vendorRepository.save(vendor);
        return VendorSummaryResponse.from(vendor);
    }

    @Transactional
    public VendorSummaryResponse startVendor(Long vendorId) {
        Vendor vendor = findVendor(vendorId);

        if (vendor.getStatus() != VendorStatus.STOPPED) {
            throw new BadRequestException("Only STOPPED vendors can be restarted. Current status: "
                    + vendor.getStatus());
        }

        vendor.setStatus(VendorStatus.ACTIVE);
        vendorRepository.save(vendor);
        return VendorSummaryResponse.from(vendor);
    }

    // ── Helper ────────────────────────────────────────────────────────────────

    private Vendor findVendor(Long vendorId) {
        return vendorRepository.findById(vendorId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found with id: " + vendorId));
    }
}
