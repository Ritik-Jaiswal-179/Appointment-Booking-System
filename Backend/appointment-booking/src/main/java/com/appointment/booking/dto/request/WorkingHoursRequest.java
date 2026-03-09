package com.appointment.booking.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalTime;
import java.util.List;

@Getter
@Setter
public class WorkingHoursRequest {

    @NotNull
    @Valid
    private List<DaySchedule> schedule;

    @Getter
    @Setter
    public static class DaySchedule {

        @NotNull(message = "Day of week is required")
        private Integer dayOfWeek; // 0=Sunday, 6=Saturday

        @NotNull(message = "isWorking flag is required")
        private Boolean isWorking;

        // Required when isWorking = true
        private LocalTime startTime;
        private LocalTime endTime;
    }
}
