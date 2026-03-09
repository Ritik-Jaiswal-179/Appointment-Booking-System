package com.appointment.booking.dto.request;

import com.appointment.booking.enums.BookingStatus;
import lombok.Getter;
import lombok.Setter;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

@Getter
@Setter
public class BookingFilterRequest {

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate date;         // filter by specific date

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate fromDate;     // filter by date range start

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate toDate;       // filter by date range end

    private BookingStatus status;   // filter by status

    private String customerPhone;   // filter by customer phone
}
