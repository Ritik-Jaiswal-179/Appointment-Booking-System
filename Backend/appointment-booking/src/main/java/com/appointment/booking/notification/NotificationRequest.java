package com.appointment.booking.notification;

import com.appointment.booking.enums.NotificationChannel;
import com.appointment.booking.enums.NotificationType;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class NotificationRequest {
    private Long             bookingId;
    private NotificationType type;
    private NotificationChannel channel;
    private String           recipient;   // phone or email depending on channel
    private String           subject;     // for email only
    private String           message;     // the actual notification text
}
