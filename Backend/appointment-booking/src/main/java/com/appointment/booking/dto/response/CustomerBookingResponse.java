package com.appointment.booking.dto.response;

import com.appointment.booking.entity.Booking;
import com.appointment.booking.entity.BookingService;
import com.appointment.booking.enums.BookingStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Getter
@Builder
public class CustomerBookingResponse {

    // Booking info
    private String bookingRef;
    private BookingStatus status;
    private LocalDate appointmentDate;
    private LocalTime startTime;
    private LocalTime endTime;
    private BigDecimal totalPrice;
    private Integer totalDuration;
    private LocalDateTime createdAt;
    private LocalDateTime cancelledAt;

    // Customer info
    private String customerName;
    private String customerPhone;
    private String customerEmail;

    // Vendor / Business info (useful for customer to contact)
    private String businessName;
    private String businessAddress;
    private String businessPhone;
    private String businessEmail;

    // Services booked
    private List<ServiceItem> services;

    // Cancellation info
    private boolean cancellable;        // true if still within cancellation window
    private String cancellationMessage; // explains why cancellation is/isn't allowed

    public static CustomerBookingResponse from(Booking booking, boolean cancellable,
                                                String cancellationMessage) {
        List<ServiceItem> services = booking.getBookingServices().stream()
                .map(ServiceItem::from)
                .toList();

        return CustomerBookingResponse.builder()
                .bookingRef(booking.getBookingRef())
                .status(booking.getStatus())
                .appointmentDate(booking.getAppointmentDate())
                .startTime(booking.getStartTime())
                .endTime(booking.getEndTime())
                .totalPrice(booking.getTotalPrice())
                .totalDuration(booking.getTotalDuration())
                .createdAt(booking.getCreatedAt())
                .cancelledAt(booking.getCancelledAt())
                .customerName(booking.getCustomerName())
                .customerPhone(booking.getCustomerPhone())
                .customerEmail(booking.getCustomerEmail())
                .businessName(booking.getVendor().getBusinessName())
                .businessAddress(booking.getVendor().getBusinessAddress())
                .businessPhone(booking.getVendor().getBusinessPhone())
                .businessEmail(booking.getVendor().getBusinessEmail())
                .services(services)
                .cancellable(cancellable)
                .cancellationMessage(cancellationMessage)
                .build();
    }

    @Getter
    @Builder
    public static class ServiceItem {
        private String serviceName;
        private BigDecimal servicePrice;
        private Integer serviceDuration;

        public static ServiceItem from(BookingService bs) {
            return ServiceItem.builder()
                    .serviceName(bs.getServiceName())
                    .servicePrice(bs.getServicePrice())
                    .serviceDuration(bs.getServiceDuration())
                    .build();
        }
    }
}
