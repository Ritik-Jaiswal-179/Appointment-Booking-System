package com.appointment.booking.repository;

import com.appointment.booking.entity.NotificationLog;
import com.appointment.booking.enums.NotificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface NotificationLogRepository extends JpaRepository<NotificationLog, Long> {

    List<NotificationLog> findByBookingId(Long bookingId);

    // Reminder scheduler — find pending reminders due to be sent
    @Query("SELECT n FROM NotificationLog n WHERE n.status = 'PENDING' " +
           "AND n.scheduledAt <= :now AND n.scheduledAt IS NOT NULL")
    List<NotificationLog> findDueReminders(@Param("now") LocalDateTime now);
}
