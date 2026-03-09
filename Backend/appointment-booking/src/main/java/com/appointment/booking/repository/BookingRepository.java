package com.appointment.booking.repository;

import com.appointment.booking.entity.Booking;
import com.appointment.booking.enums.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    Optional<Booking> findByBookingRef(String bookingRef);

    Optional<Booking> findByBookingRefAndCustomerPhone(String bookingRef, String customerPhone);

    // For daily limit check — count active bookings for a phone on a date
    @Query("SELECT COUNT(b) FROM Booking b WHERE b.customerPhone = :phone " +
           "AND b.appointmentDate = :date AND b.status = 'CONFIRMED'")
    long countActiveBookingsByPhoneAndDate(@Param("phone") String phone, @Param("date") LocalDate date);

    // For slot generation — get all confirmed bookings for a vendor on a date
    List<Booking> findByVendorIdAndAppointmentDateAndStatus(
            Long vendorId, LocalDate date, BookingStatus status);

    // For re-booking warning — same service same phone same day
    @Query("SELECT COUNT(b) FROM Booking b JOIN b.bookingServices bs " +
           "WHERE b.customerPhone = :phone AND b.appointmentDate = :date " +
           "AND bs.service.id = :serviceId AND b.status = 'CONFIRMED'")
    long countSameServiceBooking(@Param("phone") String phone,
                                 @Param("date") LocalDate date,
                                 @Param("serviceId") Long serviceId);

    // Vendor dashboard — bookings for a vendor on a date
    List<Booking> findByVendorIdAndAppointmentDate(Long vendorId, LocalDate date);

    // All bookings for a vendor with status filter
    List<Booking> findByVendorIdAndStatus(Long vendorId, BookingStatus status);

    // Filter bookings by vendor + optional date range + optional status + optional phone
    @Query("SELECT b FROM Booking b WHERE b.vendor.id = :vendorId " +
           "AND (:fromDate IS NULL OR b.appointmentDate >= :fromDate) " +
           "AND (:toDate IS NULL OR b.appointmentDate <= :toDate) " +
           "AND (:status IS NULL OR b.status = :status) " +
           "AND (:phone IS NULL OR b.customerPhone = :phone) " +
           "ORDER BY b.appointmentDate DESC, b.startTime ASC")
    List<Booking> findByVendorIdWithFilters(
            @Param("vendorId") Long vendorId,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate,
            @Param("status") BookingStatus status,
            @Param("phone") String phone);

    // ── Dashboard queries ─────────────────────────────────────────────────────

    // Total revenue for a vendor in a date range (COMPLETED bookings only)
    @Query("SELECT COALESCE(SUM(b.totalPrice), 0) FROM Booking b " +
           "WHERE b.vendor.id = :vendorId " +
           "AND b.status = 'COMPLETED' " +
           "AND b.appointmentDate BETWEEN :fromDate AND :toDate")
    java.math.BigDecimal getTotalRevenue(
            @Param("vendorId") Long vendorId,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate);

    // Count bookings by status for a vendor in a date range
    @Query("SELECT COUNT(b) FROM Booking b " +
           "WHERE b.vendor.id = :vendorId " +
           "AND b.status = :status " +
           "AND b.appointmentDate BETWEEN :fromDate AND :toDate")
    long countByVendorAndStatusAndDateRange(
            @Param("vendorId") Long vendorId,
            @Param("status") BookingStatus status,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate);

    // Total bookings for a vendor in a date range (all statuses)
    @Query("SELECT COUNT(b) FROM Booking b " +
           "WHERE b.vendor.id = :vendorId " +
           "AND b.appointmentDate BETWEEN :fromDate AND :toDate")
    long countAllByVendorAndDateRange(
            @Param("vendorId") Long vendorId,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate);

    // Most booked services — returns [serviceName, count] pairs
    @Query("SELECT bs.serviceName, COUNT(bs) as bookingCount " +
           "FROM BookingService bs " +
           "WHERE bs.booking.vendor.id = :vendorId " +
           "AND bs.booking.appointmentDate BETWEEN :fromDate AND :toDate " +
           "AND bs.booking.status != 'CANCELLED' " +
           "GROUP BY bs.serviceName " +
           "ORDER BY bookingCount DESC")
    List<Object[]> getMostBookedServices(
            @Param("vendorId") Long vendorId,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate);

    // Daily booking counts for chart — returns [date, count] pairs
    @Query("SELECT b.appointmentDate, COUNT(b) FROM Booking b " +
           "WHERE b.vendor.id = :vendorId " +
           "AND b.appointmentDate BETWEEN :fromDate AND :toDate " +
           "AND b.status != 'CANCELLED' " +
           "GROUP BY b.appointmentDate " +
           "ORDER BY b.appointmentDate ASC")
    List<Object[]> getDailyBookingCounts(
            @Param("vendorId") Long vendorId,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate);
}
