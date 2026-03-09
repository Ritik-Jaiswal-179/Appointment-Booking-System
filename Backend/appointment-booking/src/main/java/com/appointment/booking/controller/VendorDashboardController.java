package com.appointment.booking.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import com.appointment.booking.dto.response.ApiResponse;
import com.appointment.booking.dto.response.BookingResponse;
import com.appointment.booking.dto.response.DashboardResponse;
import com.appointment.booking.security.AuthenticatedUser;
import com.appointment.booking.service.VendorDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@Tag(name = "Vendor - Dashboard", description = "Vendor dashboard stats, revenue and top services")
@RestController
@RequestMapping("/api/vendor/dashboard")
@RequiredArgsConstructor
public class VendorDashboardController {

    private final VendorDashboardService dashboardService;

    /**
     * GET /api/vendor/dashboard
     * Full dashboard — today summary + period stats + top services + daily chart
     * Optional: ?fromDate=2025-03-01&toDate=2025-03-31 (defaults to current month)
     * 📁 Vendor Dashboard → Full Dashboard
     */
    @GetMapping
    public ResponseEntity<ApiResponse<DashboardResponse>> getDashboard(
            @AuthenticationPrincipal AuthenticatedUser vendor,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate) {

        return ResponseEntity.ok(ApiResponse.success(
                dashboardService.getDashboard(vendor.getId(), fromDate, toDate)));
    }

    /**
     * GET /api/vendor/dashboard/today
     * Today's quick summary — total, confirmed, completed, no-shows, revenue
     * 📁 Vendor Dashboard → Today Summary
     */
    @GetMapping("/today")
    public ResponseEntity<ApiResponse<DashboardResponse.TodaySummary>> getTodaySummary(
            @AuthenticationPrincipal AuthenticatedUser vendor) {

        return ResponseEntity.ok(ApiResponse.success(
                dashboardService.getTodaySummary(vendor.getId())));
    }

    /**
     * GET /api/vendor/dashboard/today/bookings
     * Today's full booking list with customer details
     * 📁 Vendor Dashboard → Today's Bookings List
     */
    @GetMapping("/today/bookings")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getTodaysBookings(
            @AuthenticationPrincipal AuthenticatedUser vendor) {

        return ResponseEntity.ok(ApiResponse.success(
                dashboardService.getTodaysBookingList(vendor.getId())));
    }

    /**
     * GET /api/vendor/dashboard/stats?fromDate=&toDate=
     * Period stats — revenue, counts, completion rate, no-show rate
     * 📁 Vendor Dashboard → Period Stats
     */
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<DashboardResponse.PeriodStats>> getPeriodStats(
            @AuthenticationPrincipal AuthenticatedUser vendor,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate) {

        return ResponseEntity.ok(ApiResponse.success(
                dashboardService.getPeriodStats(vendor.getId(), fromDate, toDate)));
    }

    /**
     * GET /api/vendor/dashboard/top-services?fromDate=&toDate=
     * Most booked services ranked by booking count
     * 📁 Vendor Dashboard → Top Services
     */
    @GetMapping("/top-services")
    public ResponseEntity<ApiResponse<List<DashboardResponse.ServiceStat>>> getTopServices(
            @AuthenticationPrincipal AuthenticatedUser vendor,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate) {

        return ResponseEntity.ok(ApiResponse.success(
                dashboardService.getTopServices(vendor.getId(), fromDate, toDate)));
    }
}
