package com.appointment.booking.service;

import com.appointment.booking.dto.response.BookingResponse;
import com.appointment.booking.dto.response.DashboardResponse;
import com.appointment.booking.dto.response.DashboardResponse.*;
import com.appointment.booking.enums.BookingStatus;
import com.appointment.booking.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VendorDashboardService {

    private final BookingRepository bookingRepository;

    // ── Full dashboard (default: current month) ───────────────────────────────

    public DashboardResponse getDashboard(Long vendorId, LocalDate fromDate, LocalDate toDate) {
        // Default to current month if no range provided
        if (fromDate == null) fromDate = LocalDate.now().withDayOfMonth(1);
        if (toDate == null)   toDate   = LocalDate.now();

        return DashboardResponse.builder()
                .fromDate(fromDate)
                .toDate(toDate)
                .today(buildTodaySummary(vendorId))
                .period(buildPeriodStats(vendorId, fromDate, toDate))
                .topServices(buildTopServices(vendorId, fromDate, toDate))
                .dailyBookings(buildDailyBookings(vendorId, fromDate, toDate))
                .build();
    }

    // ── Today's summary ───────────────────────────────────────────────────────

    public TodaySummary getTodaySummary(Long vendorId) {
        return buildTodaySummary(vendorId);
    }

    // ── Period stats ──────────────────────────────────────────────────────────

    public PeriodStats getPeriodStats(Long vendorId, LocalDate fromDate, LocalDate toDate) {
        if (fromDate == null) fromDate = LocalDate.now().withDayOfMonth(1);
        if (toDate == null)   toDate   = LocalDate.now();
        return buildPeriodStats(vendorId, fromDate, toDate);
    }

    // ── Top services ──────────────────────────────────────────────────────────

    public List<ServiceStat> getTopServices(Long vendorId, LocalDate fromDate, LocalDate toDate) {
        if (fromDate == null) fromDate = LocalDate.now().withDayOfMonth(1);
        if (toDate == null)   toDate   = LocalDate.now();
        return buildTopServices(vendorId, fromDate, toDate);
    }

    // ── Today's bookings list ─────────────────────────────────────────────────

    public List<BookingResponse> getTodaysBookingList(Long vendorId) {
        return bookingRepository
                .findByVendorIdAndAppointmentDate(vendorId, LocalDate.now())
                .stream()
                .map(BookingResponse::from)
                .toList();
    }

    // ── Private builders ──────────────────────────────────────────────────────

    private TodaySummary buildTodaySummary(Long vendorId) {
        LocalDate today = LocalDate.now();

        long confirmed  = bookingRepository.countByVendorAndStatusAndDateRange(vendorId, BookingStatus.CONFIRMED,  today, today);
        long completed  = bookingRepository.countByVendorAndStatusAndDateRange(vendorId, BookingStatus.COMPLETED,  today, today);
        long cancelled  = bookingRepository.countByVendorAndStatusAndDateRange(vendorId, BookingStatus.CANCELLED,  today, today);
        long noShow     = bookingRepository.countByVendorAndStatusAndDateRange(vendorId, BookingStatus.NO_SHOW,     today, today);
        long total      = confirmed + completed + cancelled + noShow;

        BigDecimal todayRevenue = bookingRepository.getTotalRevenue(vendorId, today, today);

        return TodaySummary.builder()
                .totalBookings(total)
                .confirmedBookings(confirmed)
                .completedBookings(completed)
                .cancelledBookings(cancelled)
                .noShowBookings(noShow)
                .todayRevenue(todayRevenue)
                .build();
    }

    private PeriodStats buildPeriodStats(Long vendorId, LocalDate fromDate, LocalDate toDate) {
        long confirmed  = bookingRepository.countByVendorAndStatusAndDateRange(vendorId, BookingStatus.CONFIRMED,  fromDate, toDate);
        long completed  = bookingRepository.countByVendorAndStatusAndDateRange(vendorId, BookingStatus.COMPLETED,  fromDate, toDate);
        long cancelled  = bookingRepository.countByVendorAndStatusAndDateRange(vendorId, BookingStatus.CANCELLED,  fromDate, toDate);
        long noShow     = bookingRepository.countByVendorAndStatusAndDateRange(vendorId, BookingStatus.NO_SHOW,     fromDate, toDate);
        long total      = confirmed + completed + cancelled + noShow;

        BigDecimal revenue = bookingRepository.getTotalRevenue(vendorId, fromDate, toDate);

        // Rates calculated from non-cancelled bookings only
        long nonCancelled = confirmed + completed + noShow;
        double completionRate = nonCancelled > 0
                ? BigDecimal.valueOf((double) completed / nonCancelled * 100)
                            .setScale(1, RoundingMode.HALF_UP).doubleValue()
                : 0.0;
        double noShowRate = nonCancelled > 0
                ? BigDecimal.valueOf((double) noShow / nonCancelled * 100)
                            .setScale(1, RoundingMode.HALF_UP).doubleValue()
                : 0.0;

        return PeriodStats.builder()
                .totalBookings(total)
                .confirmedBookings(confirmed)
                .completedBookings(completed)
                .cancelledBookings(cancelled)
                .noShowBookings(noShow)
                .totalRevenue(revenue)
                .completionRate(completionRate)
                .noShowRate(noShowRate)
                .build();
    }

    private List<ServiceStat> buildTopServices(Long vendorId, LocalDate fromDate, LocalDate toDate) {
        return bookingRepository.getMostBookedServices(vendorId, fromDate, toDate)
                .stream()
                .map(row -> ServiceStat.builder()
                        .serviceName((String) row[0])
                        .bookingCount((Long) row[1])
                        .build())
                .toList();
    }

    private List<DailyCount> buildDailyBookings(Long vendorId, LocalDate fromDate, LocalDate toDate) {
        return bookingRepository.getDailyBookingCounts(vendorId, fromDate, toDate)
                .stream()
                .map(row -> DailyCount.builder()
                        .date((LocalDate) row[0])
                        .count((Long) row[1])
                        .build())
                .toList();
    }
}
