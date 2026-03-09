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
public class BookingResponse {

    private Long id;
    private String bookingRef;
    private Long vendorId;
    private String businessName;

    // Customer
    private String customerName;
    private String customerPhone;
    private String customerEmail;

    // Appointment
    private LocalDate appointmentDate;
    private LocalTime startTime;
    private LocalTime endTime;

    // Status
    private BookingStatus status;
    private LocalDateTime cancelledAt;
    private LocalDateTime completedAt;

    // Services snapshot
    private List<BookedServiceItem> services;

    // Totals
    private BigDecimal totalPrice;
    private Integer totalDuration;

    private LocalDateTime createdAt;

    public static BookingResponse from(Booking booking) {
        List<BookedServiceItem> services = booking.getBookingServices().stream()
                .map(BookedServiceItem::from)
                .toList();

        return BookingResponse.builder()
                .id(booking.getId())
                .bookingRef(booking.getBookingRef())
                .vendorId(booking.getVendor().getId())
                .businessName(booking.getVendor().getBusinessName())
                .customerName(booking.getCustomerName())
                .customerPhone(booking.getCustomerPhone())
                .customerEmail(booking.getCustomerEmail())
                .appointmentDate(booking.getAppointmentDate())
                .startTime(booking.getStartTime())
                .endTime(booking.getEndTime())
                .status(booking.getStatus())
                .cancelledAt(booking.getCancelledAt())
                .completedAt(booking.getCompletedAt())
                .services(services)
                .totalPrice(booking.getTotalPrice())
                .totalDuration(booking.getTotalDuration())
                .createdAt(booking.getCreatedAt())
                .build();
    }

    @Getter
    @Builder
    public static class BookedServiceItem {
        private Long serviceId;
        private String serviceName;
        private BigDecimal servicePrice;
        private Integer serviceDuration;

        public static BookedServiceItem from(BookingService bs) {
            return BookedServiceItem.builder()
                    .serviceId(bs.getService() != null ? bs.getService().getId() : null)
                    .serviceName(bs.getServiceName())
                    .servicePrice(bs.getServicePrice())
                    .serviceDuration(bs.getServiceDuration())
                    .build();
        }
    }
}
