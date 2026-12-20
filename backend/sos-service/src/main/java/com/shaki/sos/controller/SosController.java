package com.shaki.sos.controller;

import com.shaki.common.constant.KafkaTopics;
import com.shaki.common.event.DomainEvent;
import com.shaki.common.exception.BusinessException;
import com.shaki.sos.entity.SosAlert;
import com.shaki.sos.integration.TwilioSmsClient;
import com.shaki.sos.repository.SosAlertRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/sos")
@RequiredArgsConstructor
public class SosController {

    private final SosAlertRepository repo;
    private final TwilioSmsClient sms;
    private final KafkaTemplate<String, Object> kafka;

    @PostMapping("/trigger")
    @SuppressWarnings("unchecked")
    public Map<String, Object> trigger(HttpServletRequest req, @RequestBody Map<String, Object> body) {
        String userId = req.getHeader("X-User-Id");
        if (userId == null) throw BusinessException.unauthorized("Missing X-User-Id");
        Double lat = num(body.get("lat"));
        Double lng = num(body.get("lng"));
        if (lat == null || lng == null) throw BusinessException.badRequest("lat/lng required");

        String riderName = (String) body.getOrDefault("rider_name", "SHAKI rider");
        String rideId = (String) body.get("ride_id");
        String mapsLink = "https://maps.google.com/?q=" + lat + "," + lng;
        String message = String.format(
                "[SHAKI SOS] %s may need help. Live location: %s. Please check on them immediately.",
                riderName, mapsLink);

        List<Map<String, String>> contacts = (List<Map<String, String>>) body.getOrDefault("contacts", List.of());
        List<Map<String, Object>> sent = new ArrayList<>();
        List<Map<String, Object>> failed = new ArrayList<>();

        for (Map<String, String> c : contacts) {
            String phone = normalize(c.get("phone"));
            if (sms.send(phone, message)) sent.add(Map.of("name", c.get("name"), "phone", phone));
            else failed.add(Map.of("name", c.get("name"), "phone", phone));
        }

        SosAlert alert = SosAlert.builder()
                .userId(userId).rideId(rideId).riderName(riderName)
                .lat(lat).lng(lng).mapsLink(mapsLink)
                .contactsSent(sent.toString()).status("TRIGGERED").build();
        repo.save(alert);

        kafka.send(KafkaTopics.SOS_TRIGGERED, alert.getId(), DomainEvent.builder()
                .eventId(UUID.randomUUID().toString()).eventType(KafkaTopics.SOS_TRIGGERED)
                .aggregateId(alert.getId()).source("sos-service").occurredAt(Instant.now())
                .payload(Map.of("userId", userId, "lat", lat, "lng", lng,
                        "rideId", rideId == null ? "" : rideId, "mapsLink", mapsLink)).build());

        return Map.of(
                "success", !sent.isEmpty() || contacts.isEmpty(),
                "sent", sent, "failed", failed,
                "maps_link", mapsLink,
                "alertId", alert.getId()
        );
    }

    @GetMapping("/my")
    public List<SosAlert> mine(HttpServletRequest req) {
        return repo.findByUserIdOrderByCreatedAtDesc(req.getHeader("X-User-Id"));
    }

    @PatchMapping("/{id}/resolve")
    public SosAlert resolve(@PathVariable String id) {
        SosAlert a = repo.findById(id).orElseThrow(() -> BusinessException.notFound("alert"));
        a.setStatus("RESOLVED");
        return repo.save(a);
    }

    @GetMapping("/health")
    public Map<String, String> health() { return Map.of("status", "UP"); }

    private String normalize(String p) {
        if (p == null) return "";
        String out = p.replaceAll("[^+0-9]", "");
        return out.startsWith("+") ? out : "+91" + out;
    }

    private Double num(Object o) {
        if (o == null) return null;
        if (o instanceof Number n) return n.doubleValue();
        try { return Double.parseDouble(o.toString()); } catch (Exception e) { return null; }
    }
}
