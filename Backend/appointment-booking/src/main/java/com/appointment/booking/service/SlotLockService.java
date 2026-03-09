package com.appointment.booking.service;

import com.appointment.booking.entity.SlotLock;
import com.appointment.booking.entity.Vendor;
import com.appointment.booking.exception.ResourceNotFoundException;
import com.appointment.booking.exception.SlotNotAvailableException;
import com.appointment.booking.repository.SlotLockRepository;
import com.appointment.booking.repository.VendorRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class SlotLockService {

    private static final int LOCK_TTL_SECONDS = 60; // 1 minute lock

    private final SlotLockRepository  slotLockRepository;
    private final VendorRepository    vendorRepository;
    private final SlotGenerationService slotGenerationService;

    /**
     * Attempt to acquire a temporary slot lock.
     * Uses DB unique constraint on (vendor_id, lock_date, start_time) to prevent race conditions.
     * First request wins — concurrent requests get SlotNotAvailableException.
     */
    @Transactional
    public SlotLock acquireLock(Long vendorId, LocalDate date, LocalTime startTime,
                                 LocalTime endTime, String sessionToken) {

        Vendor vendor = vendorRepository.findById(vendorId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found"));

        // Double-check slot is still free before attempting to lock
        if (!slotGenerationService.isSlotFree(vendorId, date, startTime, endTime)) {
            throw new SlotNotAvailableException(
                    "This slot is no longer available. Please select a different time.");
        }

        SlotLock lock = SlotLock.builder()
                .vendor(vendor)
                .lockDate(date)
                .startTime(startTime)
                .endTime(endTime)
                .lockedBySession(sessionToken)
                .expiresAt(LocalDateTime.now().plusSeconds(LOCK_TTL_SECONDS))
                .build();

        try {
            return slotLockRepository.save(lock);
        } catch (DataIntegrityViolationException e) {
            // Another request inserted a lock for the same slot at the same time
            throw new SlotNotAvailableException(
                    "This slot was just taken by another customer. Please select a different time.");
        }
    }

    /**
     * Release a lock manually (e.g. customer cancelled before confirming).
     */
    @Transactional
    public void releaseLock(Long lockId, String sessionToken) {
        slotLockRepository.findById(lockId).ifPresent(lock -> {
            if (lock.getLockedBySession().equals(sessionToken) && lock.getBooking() == null) {
                slotLockRepository.delete(lock);
            }
        });
    }

    /**
     * Scheduled cleanup — removes all expired unconfirmed locks every 30 seconds.
     * This ensures abandoned booking attempts don't permanently block slots.
     */
    @Scheduled(fixedDelay = 30_000)
    @Transactional
    public void cleanupExpiredLocks() {
        int deleted = slotLockRepository.deleteExpiredLocks(LocalDateTime.now());
        if (deleted > 0) {
            log.debug("Cleaned up {} expired slot locks", deleted);
        }
    }
}
