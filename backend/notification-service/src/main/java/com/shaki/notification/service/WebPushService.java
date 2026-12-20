package com.shaki.notification.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.shaki.notification.entity.PushSubscription;
import com.shaki.notification.repository.PushSubscriptionRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import nl.martijndwars.webpush.Notification;
import nl.martijndwars.webpush.PushService;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.security.Security;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class WebPushService {

    private final PushSubscriptionRepository repo;
    private final ObjectMapper json = new ObjectMapper();

    @Value("${shaki.vapid.public-key}") private String publicKey;
    @Value("${shaki.vapid.private-key}") private String privateKey;
    @Value("${shaki.vapid.subject}") private String subject;

    private PushService pushService;

    @PostConstruct
    public void init() {
        Security.addProvider(new BouncyCastleProvider());
        try {
            pushService = new PushService()
                    .setPublicKey(publicKey)
                    .setPrivateKey(privateKey)
                    .setSubject(subject);
            log.info("Web Push service initialized");
        } catch (Exception e) {
            log.error("Web Push init failed: {}", e.getMessage());
        }
    }

    public String getPublicKey() { return publicKey; }

    public PushSubscription subscribe(String userId, String endpoint, String p256dh, String auth) {
        PushSubscription sub = repo.findByEndpoint(endpoint).orElseGet(() -> PushSubscription.builder()
                .userId(userId).endpoint(endpoint).p256dh(p256dh).auth(auth).active(true).build());
        sub.setUserId(userId); sub.setP256dh(p256dh); sub.setAuth(auth); sub.setActive(true);
        return repo.save(sub);
    }

    public int sendToUser(String userId, String title, String body, Map<String, Object> data) {
        int sent = 0;
        List<PushSubscription> subs = repo.findByUserIdAndActiveTrue(userId);
        for (PushSubscription s : subs) {
            if (send(s, title, body, data)) sent++;
        }
        return sent;
    }

    public boolean send(PushSubscription s, String title, String body, Map<String, Object> data) {
        try {
            Map<String, Object> payload = Map.of("title", title, "body", body, "data", data == null ? Map.of() : data);
            Notification n = new Notification(s.getEndpoint(), s.getP256dh(), s.getAuth(),
                    json.writeValueAsBytes(payload));
            var resp = pushService.send(n);
            if (resp.getStatusLine().getStatusCode() >= 400) {
                if (resp.getStatusLine().getStatusCode() == 410 || resp.getStatusLine().getStatusCode() == 404) {
                    s.setActive(false); repo.save(s);
                }
                return false;
            }
            return true;
        } catch (Exception e) {
            log.warn("Push send failed: {}", e.getMessage());
            return false;
        }
    }
}
