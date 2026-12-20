package com.shaki.gateway.filter;

import com.shaki.common.security.JwtUtil;
import io.jsonwebtoken.Claims;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.List;

/**
 * Validates JWT (except for whitelisted paths), decodes claims, and injects
 * X-User-Id / X-User-Role / X-User-Phone headers for downstream services.
 */
@Slf4j
@Component
public class JwtAuthGlobalFilter implements GlobalFilter, Ordered {

    private static final List<String> WHITELIST = List.of(
            "/api/otp/",              // login flow - no token yet
            "/api/auth/refresh",      // exchanging refresh token, not access token
            "/api/auth/health",
            "/api/share/",            // public ride-share links, by design
            "/api/payments/webhook",  // called by Razorpay, not the browser
            "/api/push/vapid-public-key" // needed before a user has a session
    );

    // any path ending in /health stays public too (used by monitoring)
    private boolean isPublic(String path) {
        return WHITELIST.stream().anyMatch(path::startsWith) || path.endsWith("/health");
    }

    private final JwtUtil jwtUtil;

    public JwtAuthGlobalFilter(
            @Value("${shaki.jwt.secret}") String secret,
            @Value("${shaki.jwt.access-ttl-ms:3600000}") long access,
            @Value("${shaki.jwt.refresh-ttl-ms:2592000000}") long refresh) {
        this.jwtUtil = new JwtUtil(secret, access, refresh);
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest req = exchange.getRequest();
        String path = req.getURI().getPath();

        if (isPublic(path)) return chain.filter(exchange);

        String auth = req.getHeaders().getFirst("Authorization");
        if (auth == null || !auth.startsWith("Bearer ")) return unauthorized(exchange, "Missing token");

        String token = auth.substring(7);
        try {
            Claims claims = jwtUtil.parse(token);
            String userId = claims.getSubject();
            String role = claims.get("role", String.class);
            String phone = claims.get("phone", String.class);

            ServerHttpRequest mutated = req.mutate()
                    .header("X-User-Id", userId == null ? "" : userId)
                    .header("X-User-Role", role == null ? "RIDER" : role)
                    .header("X-User-Phone", phone == null ? "" : phone)
                    .build();
            return chain.filter(exchange.mutate().request(mutated).build());
        } catch (Exception e) {
            log.warn("JWT validation failed: {}", e.getMessage());
            return unauthorized(exchange, "Invalid token");
        }
    }

    private Mono<Void> unauthorized(ServerWebExchange ex, String msg) {
        ex.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
        ex.getResponse().getHeaders().add("Content-Type", "application/json");
        byte[] body = ("{\"success\":false,\"error\":\"" + msg + "\"}").getBytes();
        return ex.getResponse().writeWith(Mono.just(ex.getResponse().bufferFactory().wrap(body)));
    }

    @Override public int getOrder() { return -100; }
}