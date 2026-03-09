package com.appointment.booking.notification;

import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class EmailSender implements NotificationSender {

    private final JavaMailSender mailSender;

    @Value("${app.notification.email-from}")
    private String fromEmail;

    @Value("${app.notification.email-from-name}")
    private String fromName;

    @Override
    public void send(NotificationRequest request) throws Exception {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setFrom(fromEmail, fromName);
        helper.setTo(request.getRecipient());
        helper.setSubject(request.getSubject() != null
                ? request.getSubject()
                : "Appointment Booking Notification");
        helper.setText(request.getMessage(), true); // true = HTML content

        mailSender.send(message);
        log.info("Email sent to {}", request.getRecipient());
    }
}
