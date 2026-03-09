package com.appointment.booking.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalTime;

@Getter
@Builder
public class SlotResponse {
    private LocalTime startTime;
    private LocalTime endTime;
    private boolean available;
}
