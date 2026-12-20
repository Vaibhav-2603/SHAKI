package com.shaki.common.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Slf4j
public class JwtUtil {

    private final SecretKey key;
    private final long accessTtlMs;
    private final long refreshTtlMs;

    public JwtUtil(String secret, long accessTtlMs, long refreshTtlMs) {
        byte[] bytes = secret.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < 32) {
            byte[] padded = new byte[32];
            System.arraycopy(bytes, 0, padded, 0, bytes.length);
            bytes = padded;
        }
        this.key = Keys.hmacShaKeyFor(bytes);
        this.accessTtlMs = accessTtlMs;
        this.refreshTtlMs = refreshTtlMs;
    }

    public String generateAccessToken(String userId, String phone, String role) {
        return build(userId, phone, role, "access", accessTtlMs);
    }

    public String generateRefreshToken(String userId, String phone, String role) {
        return build(userId, phone, role, "refresh", refreshTtlMs);
    }

    private String build(String userId, String phone, String role, String type, long ttlMs) {
        return Jwts.builder()
                .subject(userId)
                .claim("phone", phone)
                .claim("role", role)
                .claim("type", type)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + ttlMs))
                .signWith(key)
                .compact();
    }

    public Claims parse(String token) {
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
    }

    public boolean isValid(String token) {
        try {
            parse(token);
            return true;
        } catch (Exception e) {
            log.debug("Invalid JWT: {}", e.getMessage());
            return false;
        }
    }

    /** True only if the token is well-formed, unexpired, AND was issued as a refresh token. */
    public boolean isValidRefreshToken(String token) {
        try {
            return "refresh".equals(parse(token).get("type", String.class));
        } catch (Exception e) {
            log.debug("Invalid refresh JWT: {}", e.getMessage());
            return false;
        }
    }

    public String getUserId(String token) { return parse(token).getSubject(); }
    public String getRole(String token) { return parse(token).get("role", String.class); }
    public String getPhone(String token) { return parse(token).get("phone", String.class); }
    public String getType(String token) { return parse(token).get("type", String.class); }
}