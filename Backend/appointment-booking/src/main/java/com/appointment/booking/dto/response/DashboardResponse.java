package com.appointment.booking.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Getter
@Builder
public class DashboardResponse {

    // Date range this dashboard covers
    private LocalDate fromDate;
    private LocalDate toDate;

    // Today's snapshot
    private TodaySummary today;

    // Period stats
    private PeriodStats period;

    // Top services
    private List<ServiceStat> topServices;

    // Daily chart data
    private List<DailyCount> dailyBookings;

    // ── Nested DTOs ───────────────────────────────────────────────────────────

    @Getter
    @Builder
    public static class TodaySummary {
        private long totalBookings;
        private long confirmedBookings;
        private long completedBookings;
        private long cancelledBookings;
        private long noShowBookings;
        private BigDecimal todayRevenue;
    }

    @Getter
    @Builder
    public static class PeriodStats {
        private long totalBookings;
        private long confirmedBookings;
        private long completedBookings;
        private long cancelledBookings;
        private long noShowBookings;
        private BigDecimal totalRevenue;
        private double completionRate;   // % of non-cancelled bookings completed
        private double noShowRate;       // % of non-cancelled bookings that were no-shows
    }

    @Getter
    @Builder
    public static class ServiceStat {
        private String serviceName;
        private long bookingCount;
    }

    @Getter
    @Builder
    public static class DailyCount {
        private LocalDate date;
        private long count;
    }
}
