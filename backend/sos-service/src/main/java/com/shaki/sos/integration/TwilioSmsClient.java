package com.shaki.sos.integration;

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
                log.info("Twilio SMS initialized");
            } catch (Exception e) { log.warn("Twilio init failed: {}", e.getMessage()); }
        }
    }

    public boolean isReady() { return initialized && from != null && !from.isBlank(); }

    public boolean send(String to, String body) {
        if (!isReady()) {
            log.info("[TWILIO-DISABLED] SOS to={} body={}", to, body);
            return false;
        }
        try {
            Message.creator(new PhoneNumber(to), new PhoneNumber(from), body).create();
            return true;
        } catch (Exception e) {
            log.warn("Twilio SOS send failed to {}: {}", to, e.getMessage());
            return false;
        }
    }
}
