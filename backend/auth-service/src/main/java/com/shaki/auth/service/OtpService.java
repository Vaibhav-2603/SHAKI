package com.shaki.auth.service;

import com.shaki.auth.dto.*;
import com.shaki.auth.entity.AuthAccount;
import com.shaki.auth.integration.TwilioSmsClient;
import com.shaki.auth.repository.AuthAccountRepository;
import com.shaki.common.constant.KafkaTopics;
import com.shaki.common.constant.UserRoles;
import com.shaki.common.event.DomainEvent;
import com.shaki.common.exception.BusinessException;
import com.shaki.common.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;

@Slf4j
@Service
@RequiredArgsConstructor
public class OtpService {

    private static final String OTP_KEY = "shaki:otp:";
    private static final String ATTEMPTS_KEY = "shaki:otp:attempts:";

    private final StringRedisTemplate redis;
    private final TwilioSmsClient sms;
    private final AuthAccountRepository repo;
    private final KafkaTemplate<String, Object> kafka;

    @Value("${shaki.otp.length:6}") private int otpLength;
    @Value("${shaki.otp.ttl-seconds:300}") private long ttlSeconds;
    @Value("${shaki.otp.max-attempts:5}") private int maxAttempts;
    @Value("${shaki.jwt.secret}") private String jwtSecret;
    @Value("${shaki.jwt.access-ttl-ms:3600000}") private long accessTtl;
    @Value("${shaki.jwt.refresh-ttl-ms:2592000000}") private long refreshTtl;

    public SendOtpResponse sendOtp(SendOtpRequest req) {
        String phone = normalize(req.getPhone());
        String code = generate();
        redis.opsForValue().set(OTP_KEY + phone, code, Duration.ofSeconds(ttlSeconds));
        redis.delete(ATTEMPTS_KEY + phone);

        boolean smsSent = sms.send(phone,
                "Your SHAKI verification code is " + code + ". Valid for 5 minutes. Never share this code.");

        if (!smsSent) log.info("[SHAKI DEMO] OTP for {} = {}", phone, code);

        return SendOtpResponse.builder()
                .success(true).smsSent(smsSent).phone(phone)
                .demoCode(smsSent ? null : code)
                .error(smsSent ? null : "SMS not delivered — using demo code")
                .build();
    }

    public AuthTokenResponse verifyOtp(VerifyOtpRequest req) {
        String phone = normalize(req.getPhone());
        String stored = redis.opsForValue().get(OTP_KEY + phone);
        if (stored == null) throw BusinessException.badRequest("OTP expired or not requested");

        Long attempts = redis.opsForValue().increment(ATTEMPTS_KEY + phone);
        redis.expire(ATTEMPTS_KEY + phone, Duration.ofSeconds(ttlSeconds));
        if (attempts != null && attempts > maxAttempts) {
            redis.delete(OTP_KEY + phone);
            throw BusinessException.badRequest("Too many attempts. Request a new OTP.");
        }

        if (!stored.equals(req.getCode().trim())) throw BusinessException.badRequest("Invalid OTP");

        redis.delete(OTP_KEY + phone);
        redis.delete(ATTEMPTS_KEY + phone);

        String role = req.getRole() == null || req.getRole().isBlank() ? UserRoles.RIDER : req.getRole().toUpperCase();
        AuthAccount acc = repo.findByPhone(phone).orElse(null);
        boolean isNew = acc == null;

        if (isNew) {
            acc = AuthAccount.builder()
                    .phone(phone).role(role).userId(UUID.randomUUID().toString())
                    .lastLoginAt(Instant.now()).active(true)
                    .build();
            repo.save(acc);
            Map<String, Object> payload = new java.util.HashMap<>(
                    Map.of("userId", acc.getUserId(), "phone", phone, "role", role));
            if (req.getName() != null && !req.getName().isBlank()) payload.put("name", req.getName().trim());
            if (req.getEmail() != null && !req.getEmail().isBlank()) payload.put("email", req.getEmail().trim());
            publish(KafkaTopics.USER_REGISTERED, acc.getUserId(), payload);
        } else {
            acc.setLastLoginAt(Instant.now());
            if (req.getRole() != null && !req.getRole().isBlank()) acc.setRole(role);
            repo.save(acc);
        }

        JwtUtil jwt = new JwtUtil(jwtSecret, accessTtl, refreshTtl);
        String access = jwt.generateAccessToken(acc.getUserId(), acc.getPhone(), acc.getRole());
        String refresh = jwt.generateRefreshToken(acc.getUserId(), acc.getPhone(), acc.getRole());

        return AuthTokenResponse.builder()
                .success(true).userId(acc.getUserId()).phone(acc.getPhone()).role(acc.getRole())
                .accessToken(access).refreshToken(refresh).expiresInMs(accessTtl).newUser(isNew)
                .build();
    }

    public AuthTokenResponse refresh(String refreshToken) {
        JwtUtil jwt = new JwtUtil(jwtSecret, accessTtl, refreshTtl);
        if (!jwt.isValidRefreshToken(refreshToken)) throw BusinessException.unauthorized("Invalid refresh token");
        String userId = jwt.getUserId(refreshToken);
        String role = jwt.getRole(refreshToken);
        String phone = jwt.getPhone(refreshToken);
        String access = jwt.generateAccessToken(userId, phone, role);
        return AuthTokenResponse.builder()
                .success(true).userId(userId).phone(phone).role(role)
                .accessToken(access).refreshToken(refreshToken).expiresInMs(accessTtl).build();
    }

    private String generate() {
        int max = (int) Math.pow(10, otpLength);
        int min = (int) Math.pow(10, otpLength - 1);
        return String.valueOf(ThreadLocalRandom.current().nextInt(min, max));
    }

    private String normalize(String phone) {
        if (phone == null) throw BusinessException.badRequest("phone is required");
        String p = phone.replaceAll("[^+0-9]", "");
        if (p.isBlank()) throw BusinessException.badRequest("phone is required");
        if (!p.startsWith("+")) p = "+91" + p;   // default India
        return p;
    }

    private void publish(String topic, String key, Map<String, Object> payload) {
        try {
            kafka.send(topic, key, DomainEvent.builder()
                    .eventId(UUID.randomUUID().toString()).eventType(topic)
                    .aggregateId(key).source("auth-service").occurredAt(Instant.now())
                    .payload(payload).build());
        } catch (Exception e) {
            log.warn("Kafka publish failed [{}]: {}", topic, e.getMessage());
        }
    }
}