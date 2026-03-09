package com.appointment.booking.dto.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class RebookingWarningResponse {
    private boolean warning;
    private String message;
    // Frontend shows this warning and re-submits with confirmedRebooking=true
}
