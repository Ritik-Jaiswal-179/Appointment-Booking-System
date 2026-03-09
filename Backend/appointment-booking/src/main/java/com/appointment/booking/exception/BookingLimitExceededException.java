package com.appointment.booking.exception;
public class BookingLimitExceededException extends RuntimeException {
    public BookingLimitExceededException(String message) { super(message); }
}
