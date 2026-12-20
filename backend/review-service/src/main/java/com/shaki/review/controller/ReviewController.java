package com.shaki.review.controller;

import com.shaki.common.constant.KafkaTopics;
import com.shaki.common.event.DomainEvent;
import com.shaki.common.exception.BusinessException;
import com.shaki.review.entity.Review;
import com.shaki.review.repository.ReviewRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewRepository repo;
    private final KafkaTemplate<String, Object> kafka;

    @PostMapping
    public Review create(HttpServletRequest req, @RequestBody Review body) {
        String userId = req.getHeader("X-User-Id");
        String role = req.getHeader("X-User-Role");
        if (userId == null) throw BusinessException.unauthorized("Missing X-User-Id");
        if (body.getRating() < 1 || body.getRating() > 5) throw BusinessException.badRequest("rating 1..5");
        if (body.getRideId() == null || body.getTargetId() == null) throw BusinessException.badRequest("rideId/targetId required");

        body.setReviewerId(userId);
        body.setReviewerRole(role == null ? "RIDER" : role);
        Review saved = repo.save(body);

        kafka.send(KafkaTopics.REVIEW_CREATED, saved.getId(), DomainEvent.builder()
                .eventId(UUID.randomUUID().toString()).eventType(KafkaTopics.REVIEW_CREATED)
                .aggregateId(saved.getId()).source("review-service").occurredAt(Instant.now())
                .payload(Map.of("targetId", saved.getTargetId(), "rating", saved.getRating(),
                        "rideId", saved.getRideId())).build());
        return saved;
    }

    @GetMapping("/target/{id}")
    public Map<String, Object> forTarget(@PathVariable String id) {
        List<Review> list = repo.findByTargetIdOrderByCreatedAtDesc(id);
        double avg = list.stream().mapToInt(Review::getRating).average().orElse(0.0);
        return Map.of("count", list.size(), "average", Math.round(avg * 100.0) / 100.0, "reviews", list);
    }

    @GetMapping("/ride/{id}")
    public List<Review> forRide(@PathVariable String id) { return repo.findByRideId(id); }

    @GetMapping("/health")
    public Map<String, String> health() { return Map.of("status", "UP"); }
}
