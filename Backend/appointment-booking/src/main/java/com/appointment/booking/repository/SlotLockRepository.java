package com.appointment.booking.repository;

import com.appointment.booking.entity.SlotLock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface SlotLockRepository extends JpaRepository<SlotLock, Long> {

    // Check if a slot is currently locked (not expired)
    @Query("SELECT sl FROM SlotLock sl WHERE sl.vendor.id = :vendorId " +
           "AND sl.lockDate = :date AND sl.startTime = :startTime " +
           "AND sl.expiresAt > :now")
    Optional<SlotLock> findActiveLock(@Param("vendorId") Long vendorId,
                                      @Param("date") LocalDate date,
                                      @Param("startTime") LocalTime startTime,
                                      @Param("now") LocalDateTime now);

    // Get all active locks for a vendor on a date (for slot generation)
    @Query("SELECT sl FROM SlotLock sl WHERE sl.vendor.id = :vendorId " +
           "AND sl.lockDate = :date AND sl.expiresAt > :now")
    List<SlotLock> findActiveLocksForVendorOnDate(@Param("vendorId") Long vendorId,
                                                   @Param("date") LocalDate date,
                                                   @Param("now") LocalDateTime now);

    // Cleanup job — delete expired locks
    @Modifying
    @Query("DELETE FROM SlotLock sl WHERE sl.expiresAt < :now AND sl.booking IS NULL")
    int deleteExpiredLocks(@Param("now") LocalDateTime now);
}
