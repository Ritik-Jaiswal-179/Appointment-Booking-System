package com.appointment.booking.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class VendorApprovalRequest {

    @NotNull(message = "Approved flag is required")
    private Boolean approved;

    // Required only when approved = false
    private String rejectionReason;
}
