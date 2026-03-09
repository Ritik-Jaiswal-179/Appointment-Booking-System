package com.appointment.booking.dto.response;

import com.appointment.booking.entity.Vendor;
import com.appointment.booking.entity.VendorWorkingHours;
import com.appointment.booking.enums.SlotMode;
import com.appointment.booking.enums.VendorStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Getter
@Builder
public class VendorDetailResponse {

    private Long id;
    private String fullName;
    private String email;
    private String phone;

    // Business info
    private String businessName;
    private String businessAddress;
    private String businessPhone;
    private String businessEmail;
    private String description;

    // Status
    private VendorStatus status;
    private String rejectionReason;
    private LocalDateTime approvedAt;

    // Booking config
    private SlotMode slotMode;
    private Integer fixedSlotDuration;
    private Integer reminderMinutes;

    // Public
    private String publicSlug;
    private String publicUrl;
    private String qrCodeUrl;

    // Schedule
    private List<WorkingHourResponse> workingHours;

    private LocalDateTime createdAt;

    public static VendorDetailResponse from(Vendor vendor, String baseUrl) {
        List<WorkingHourResponse> hours = vendor.getWorkingHours().stream()
                .map(WorkingHourResponse::from)
                .toList();

        return VendorDetailResponse.builder()
                .id(vendor.getId())
                .fullName(vendor.getFullName())
                .email(vendor.getEmail())
                .phone(vendor.getPhone())
                .businessName(vendor.getBusinessName())
                .businessAddress(vendor.getBusinessAddress())
                .businessPhone(vendor.getBusinessPhone())
                .businessEmail(vendor.getBusinessEmail())
                .description(vendor.getDescription())
                .status(vendor.getStatus())
                .rejectionReason(vendor.getRejectionReason())
                .approvedAt(vendor.getApprovedAt())
                .slotMode(vendor.getSlotMode())
                .fixedSlotDuration(vendor.getFixedSlotDuration())
                .reminderMinutes(vendor.getReminderMinutes())
                .publicSlug(vendor.getPublicSlug())
                .publicUrl(baseUrl + "/book/" + vendor.getPublicSlug())
                .qrCodeUrl(vendor.getQrCodeUrl())
                .workingHours(hours)
                .createdAt(vendor.getCreatedAt())
                .build();
    }

    @Getter
    @Builder
    public static class WorkingHourResponse {
        private Integer dayOfWeek;
        private Boolean isWorking;
        private LocalTime startTime;
        private LocalTime endTime;

        public static WorkingHourResponse from(VendorWorkingHours wh) {
            return WorkingHourResponse.builder()
                    .dayOfWeek(wh.getDayOfWeek())
                    .isWorking(wh.getIsWorking())
                    .startTime(wh.getStartTime())
                    .endTime(wh.getEndTime())
                    .build();
        }
    }
}
