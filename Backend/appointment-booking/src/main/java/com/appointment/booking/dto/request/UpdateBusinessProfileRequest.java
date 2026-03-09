package com.appointment.booking.dto.request;

import com.appointment.booking.enums.SlotMode;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateBusinessProfileRequest {

    @NotBlank(message = "Business name is required")
    private String businessName;

    private String businessAddress;
    private String businessPhone;
    private String businessEmail;
    private String description;

    @NotNull(message = "Slot mode is required")
    private SlotMode slotMode;

    // Required when slotMode = FIXED
    private Integer fixedSlotDuration;

    @NotNull(message = "Reminder minutes is required")
    @Min(value = 5, message = "Reminder must be at least 5 minutes before appointment")
    private Integer reminderMinutes;
}
