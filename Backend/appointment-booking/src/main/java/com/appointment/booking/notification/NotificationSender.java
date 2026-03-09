package com.appointment.booking.notification;

/**
 * Common interface for all notification channels.
 * Each channel (Email, SMS, WhatsApp) implements this.
 */
public interface NotificationSender {
    void send(NotificationRequest request) throws Exception;
}
