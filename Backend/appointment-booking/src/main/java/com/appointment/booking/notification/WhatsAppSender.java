package com.appointment.booking.notification;

import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class WhatsAppSender implements NotificationSender {

    @Value("${app.twilio.whatsapp-from}")
    private String whatsappFrom;

    @Override
    public void send(NotificationRequest request) throws Exception {
        // Twilio WhatsApp requires "whatsapp:" prefix on recipient number
        String to = request.getRecipient().startsWith("whatsapp:")
                ? request.getRecipient()
                : "whatsapp:" + request.getRecipient();

        Message message = Message.creator(
                new PhoneNumber(to),
                new PhoneNumber(whatsappFrom),
                request.getMessage()
        ).create();

        log.info("WhatsApp sent to {} — SID: {}", request.getRecipient(), message.getSid());
    }
}
