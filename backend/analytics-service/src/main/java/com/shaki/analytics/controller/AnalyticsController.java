package com.shaki.analytics.controller;

import com.shaki.analytics.entity.AnalyticsEvent;
import com.shaki.analytics.repository.AnalyticsEventRepository;
import com.shaki.common.constant.KafkaTopics;
import com.shaki.common.exception.BusinessException;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsEventRepository repo;

    private void requireAdmin(HttpServletRequest req) {
        String role = req.getHeader("X-User-Role");
        if (!"ADMIN".equalsIgnoreCase(role)) throw BusinessException.forbidden("Admin only");
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard(HttpServletRequest req) {
        requireAdmin(req);
        return Map.of(
                "totalEvents", repo.count(),
                "ridesRequested", repo.countByEventType(KafkaTopics.RIDE_REQUESTED),
                "ridesCompleted", repo.countByEventType(KafkaTopics.RIDE_COMPLETED),
                "ridesCancelled", repo.countByEventType(KafkaTopics.RIDE_CANCELLED),
                "sosTriggered", repo.countByEventType(KafkaTopics.SOS_TRIGGERED),
                "paymentsCompleted", repo.countByEventType(KafkaTopics.PAYMENT_COMPLETED),
                "usersRegistered", repo.countByEventType(KafkaTopics.USER_REGISTERED)
        );
    }

    @GetMapping("/events/recent")
    public List<AnalyticsEvent> recent(HttpServletRequest req) {
        requireAdmin(req);
        return repo.findTop200ByOrderByCreatedAtDesc();
    }

    @GetMapping("/health")
    public Map<String, String> health() { return Map.of("status", "UP"); }
}
