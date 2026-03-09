package com.appointment.booking.notification;

import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class SmsSender implements NotificationSender {

    @Value("${app.twilio.account-sid}")
    private String accountSid;

    @Value("${app.twilio.auth-token}")
    private String authToken;

    @Value("${app.twilio.from-phone}")
    private String fromPhone;

    @PostConstruct
    public void init() {
        Twilio.init(accountSid, authToken);
        log.info("Twilio SMS initialized");
    }

    @Override
    public void send(NotificationRequest request) throws Exception {
        Message message = Message.creator(
                new PhoneNumber(request.getRecipient()),
                new PhoneNumber(fromPhone),
                request.getMessage()
        ).create();

        log.info("SMS sent to {} — SID: {}", request.getRecipient(), message.getSid());
    }
}
