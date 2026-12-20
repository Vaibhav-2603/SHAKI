package com.shaki.auth.integration;

import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class TwilioSmsClient {

    @Value("${shaki.twilio.account-sid:}") private String sid;
    @Value("${shaki.twilio.auth-token:}") private String token;
    @Value("${shaki.twilio.phone-number:}") private String from;

    private boolean initialized = false;

    @PostConstruct
    public void init() {
        if (sid != null && !sid.isBlank() && token != null && !token.isBlank()) {
            try {
                Twilio.init(sid, token);
                initialized = true;
                log.info("Twilio initialized (from={})", from);
            } catch (Exception e) {
                log.warn("Twilio init failed: {}", e.getMessage());
            }
        } else {
            log.warn("Twilio credentials not set — SMS will be logged only");
        }
    }

    public boolean isReady() { return initialized && from != null && !from.isBlank(); }

    public boolean send(String to, String body) {
        if (!isReady()) {
            log.info("[TWILIO-DISABLED] to={} body={}", to, body);
            return false;
        }
        try {
            Message.creator(new PhoneNumber(to), new PhoneNumber(from), body).create();
            return true;
        } catch (Exception e) {
            log.warn("Twilio send failed to {}: {}", to, e.getMessage());
            return false;
        }
    }
}
