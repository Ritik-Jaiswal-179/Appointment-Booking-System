package com.appointment.booking.dto.response;

import com.appointment.booking.entity.Vendor;
import com.appointment.booking.enums.VendorStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class VendorSummaryResponse {

    private Long id;
    private String fullName;
    private String email;
    private String businessName;
    private String businessPhone;
    private VendorStatus status;
    private String publicSlug;
    private LocalDateTime createdAt;

    public static VendorSummaryResponse from(Vendor vendor) {
        return VendorSummaryResponse.builder()
                .id(vendor.getId())
                .fullName(vendor.getFullName())
                .email(vendor.getEmail())
                .businessName(vendor.getBusinessName())
                .businessPhone(vendor.getBusinessPhone())
                .status(vendor.getStatus())
                .publicSlug(vendor.getPublicSlug())
                .createdAt(vendor.getCreatedAt())
                .build();
    }
}
