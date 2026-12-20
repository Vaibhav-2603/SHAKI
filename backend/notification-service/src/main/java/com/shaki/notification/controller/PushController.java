package com.shaki.notification.controller;

import com.shaki.common.exception.BusinessException;
import com.shaki.notification.service.WebPushService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/push")
@RequiredArgsConstructor
public class PushController {

    private final WebPushService push;

    @GetMapping("/vapid-public-key")
    public Map<String, String> vapid() { return Map.of("public_key", push.getPublicKey(), "publicKey", push.getPublicKey()); }

    @PostMapping("/subscribe")
    @SuppressWarnings("unchecked")
    public Map<String, Object> subscribe(HttpServletRequest req, @RequestBody Map<String, Object> body) {
        String userId = req.getHeader("X-User-Id");
        if (userId == null) throw BusinessException.unauthorized("Missing X-User-Id");
        Map<String, Object> sub = (Map<String, Object>) body.get("subscription");
        if (sub == null) sub = body;
        String endpoint = (String) sub.get("endpoint");
        Map<String, Object> keys = (Map<String, Object>) sub.get("keys");
        if (endpoint == null || keys == null) throw BusinessException.badRequest("Invalid subscription");
        push.subscribe(userId, endpoint, (String) keys.get("p256dh"), (String) keys.get("auth"));
        return Map.of("success", true);
    }

    @PostMapping("/send")
    @SuppressWarnings("unchecked")
    public Map<String, Object> send(@RequestBody Map<String, Object> body) {
        String userId = (String) body.get("userId");
        String title = (String) body.getOrDefault("title", "SHAKI");
        String message = (String) body.getOrDefault("body", "");
        int n = push.sendToUser(userId, title, message, (Map<String, Object>) body.get("data"));
        return Map.of("success", true, "sent", n);
    }
}
