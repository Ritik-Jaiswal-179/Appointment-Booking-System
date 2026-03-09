package com.appointment.booking.dto.request;

import com.appointment.booking.enums.BookingStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateBookingStatusRequest {

    @NotNull(message = "Status is required")
    private BookingStatus status; // COMPLETED, NO_SHOW, CANCELLED

    private String cancellationReason; // optional, used when status = CANCELLED
}
