package com.appointment.booking.service;

import com.appointment.booking.dto.response.SlotResponse;
import com.appointment.booking.entity.Booking;
import com.appointment.booking.entity.SlotLock;
import com.appointment.booking.entity.Vendor;
import com.appointment.booking.entity.VendorWorkingHours;
import com.appointment.booking.enums.BookingStatus;
import com.appointment.booking.enums.SlotMode;
import com.appointment.booking.exception.BadRequestException;
import com.appointment.booking.exception.ResourceNotFoundException;
import com.appointment.booking.repository.BookingRepository;
import com.appointment.booking.repository.SlotLockRepository;
import com.appointment.booking.repository.VendorBlackoutDateRepository;
import com.appointment.booking.repository.VendorRepository;
import com.appointment.booking.repository.VendorWorkingHoursRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SlotGenerationService {

    private final VendorRepository             vendorRepository;
    private final VendorWorkingHoursRepository workingHoursRepository;
    private final VendorBlackoutDateRepository blackoutDateRepository;
    private final BookingRepository            bookingRepository;
    private final SlotLockRepository           slotLockRepository;

    /**
     * Generate available slots for a vendor on a given date.
     * Takes into account:
     * - Working hours for that day
     * - Blackout dates
     * - Existing confirmed bookings
     * - Active slot locks (concurrency)
     * - Total duration of selected services
     */
    public List<SlotResponse> getAvailableSlots(Long vendorId, LocalDate date, int totalDurationMinutes) {
        Vendor vendor = vendorRepository.findById(vendorId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found"));

        // 1. Check if date is blacked out
        if (blackoutDateRepository.existsByVendorIdAndBlackoutDate(vendorId, date)) {
            return List.of(); // no slots on blackout date
        }

        // 2. Get working hours for this day of week
        int dayOfWeek = date.getDayOfWeek().getValue() % 7; // convert to 0=Sunday format
        VendorWorkingHours workingHours = workingHoursRepository
                .findByVendorId(vendorId)
                .stream()
                .filter(wh -> wh.getDayOfWeek() == dayOfWeek)
                .findFirst()
                .orElse(null);

        if (workingHours == null || !workingHours.getIsWorking()) {
            return List.of(); // vendor doesn't work on this day
        }

        LocalTime dayStart = workingHours.getStartTime();
        LocalTime dayEnd   = workingHours.getEndTime();

        // 3. Determine slot step (granularity)
        int slotStep = resolveSlotStep(vendor, totalDurationMinutes);

        // 4. Get existing confirmed bookings for this vendor on this date
        List<Booking> existingBookings = bookingRepository
                .findByVendorIdAndAppointmentDateAndStatus(vendorId, date, BookingStatus.CONFIRMED);

        // 5. Get active slot locks (exclude expired ones)
        List<SlotLock> activeLocks = slotLockRepository
                .findActiveLocksForVendorOnDate(vendorId, date, LocalDateTime.now());

        // 6. Generate slots
        List<SlotResponse> slots = new ArrayList<>();
        LocalTime cursor = dayStart;

        while (!cursor.plusMinutes(totalDurationMinutes).isAfter(dayEnd)) {
            LocalTime slotStart = cursor;
            LocalTime slotEnd   = cursor.plusMinutes(totalDurationMinutes);

            boolean isAvailable = isSlotAvailable(slotStart, slotEnd, existingBookings, activeLocks);

            // Only include future slots if date is today
            if (date.isEqual(LocalDate.now())) {
                LocalTime now = LocalTime.now();
                if (!slotStart.isAfter(now)) {
                    cursor = cursor.plusMinutes(slotStep);
                    continue; // skip past slots
                }
            }

            slots.add(SlotResponse.builder()
                    .startTime(slotStart)
                    .endTime(slotEnd)
                    .available(isAvailable)
                    .build());

            cursor = cursor.plusMinutes(slotStep);
        }

        return slots;
    }

    /**
     * Check if a specific slot is still available (used before locking).
     */
    public boolean isSlotFree(Long vendorId, LocalDate date, LocalTime startTime, LocalTime endTime) {
        List<Booking> existingBookings = bookingRepository
                .findByVendorIdAndAppointmentDateAndStatus(vendorId, date, BookingStatus.CONFIRMED);

        List<SlotLock> activeLocks = slotLockRepository
                .findActiveLocksForVendorOnDate(vendorId, date, LocalDateTime.now());

        return isSlotAvailable(startTime, endTime, existingBookings, activeLocks);
    }

    // ── Private helpers ────────────────────────────────────────────────────────

    /**
     * A slot is unavailable if it overlaps any existing booking or active lock.
     */
    private boolean isSlotAvailable(LocalTime start, LocalTime end,
                                     List<Booking> bookings, List<SlotLock> locks) {
        // Check against confirmed bookings
        for (Booking b : bookings) {
            if (overlaps(start, end, b.getStartTime(), b.getEndTime())) {
                return false;
            }
        }
        // Check against active locks
        for (SlotLock lock : locks) {
            if (overlaps(start, end, lock.getStartTime(), lock.getEndTime())) {
                return false;
            }
        }
        return true;
    }

    /**
     * Two time ranges overlap if one starts before the other ends.
     */
    private boolean overlaps(LocalTime start1, LocalTime end1,
                              LocalTime start2, LocalTime end2) {
        return start1.isBefore(end2) && start2.isBefore(end1);
    }

    /**
     * Resolve the slot stepping interval:
     * - FIXED mode: use vendor's fixed slot duration
     * - SERVICE_BASED mode: step = total duration of selected services
     */
    private int resolveSlotStep(Vendor vendor, int totalDurationMinutes) {
        if (vendor.getSlotMode() == SlotMode.FIXED) {
            if (vendor.getFixedSlotDuration() == null || vendor.getFixedSlotDuration() <= 0) {
                throw new BadRequestException("Vendor has not configured fixed slot duration");
            }
            return vendor.getFixedSlotDuration();
        }
        // SERVICE_BASED: step equals the selected service duration
        return totalDurationMinutes;
    }
}
