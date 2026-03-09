package com.appointment.booking.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class BlackoutDateRequest {

    @NotNull(message = "Blackout date is required")
    private LocalDate blackoutDate;

    private String reason;
}
