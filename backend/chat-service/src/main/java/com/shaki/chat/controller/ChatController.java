package com.shaki.chat.controller;

import com.shaki.chat.entity.ChatMessage;
import com.shaki.chat.repository.ChatMessageRepository;
import com.shaki.common.constant.KafkaTopics;
import com.shaki.common.event.DomainEvent;
import com.shaki.common.exception.BusinessException;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ChatController {

    private final ChatMessageRepository repo;
    private final KafkaTemplate<String, Object> kafka;

    @PostMapping({"/rides/{rideId}/messages", "/chat/rides/{rideId}/messages"})
    public ChatMessage send(HttpServletRequest req, @PathVariable String rideId,
                            @RequestBody Map<String, String> body) {
        String senderId = req.getHeader("X-User-Id");
        String role = req.getHeader("X-User-Role");
        String text = body.get("text");
        if (senderId == null) throw BusinessException.unauthorized("Missing X-User-Id");
        if (text == null || text.isBlank()) throw BusinessException.badRequest("text required");

        ChatMessage m = ChatMessage.builder()
                .rideId(rideId).senderId(senderId).senderRole(role == null ? "RIDER" : role).text(text)
                .build();
        ChatMessage saved = repo.save(m);

        kafka.send(KafkaTopics.CHAT_MESSAGE, rideId, DomainEvent.builder()
                .eventId(UUID.randomUUID().toString()).eventType(KafkaTopics.CHAT_MESSAGE)
                .aggregateId(rideId).source("chat-service").occurredAt(Instant.now())
                .payload(Map.of("rideId", rideId, "senderId", senderId, "text", text,
                        "role", role == null ? "RIDER" : role)).build());

        return saved;
    }

    @GetMapping({"/rides/{rideId}/messages", "/chat/rides/{rideId}/messages"})
    public List<ChatMessage> list(@PathVariable String rideId) {
        return repo.findByRideIdOrderByCreatedAtAsc(rideId);
    }

    @GetMapping("/chat/health")
    public Map<String, String> health() { return Map.of("status", "UP"); }
}
