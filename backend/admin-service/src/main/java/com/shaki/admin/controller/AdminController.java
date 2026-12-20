package com.shaki.admin.controller;

import com.shaki.admin.entity.AuditLog;
import com.shaki.admin.repository.AuditLogRepository;
import com.shaki.common.exception.BusinessException;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AuditLogRepository audit;

    private void requireAdmin(HttpServletRequest req) {
        String role = req.getHeader("X-User-Role");
        if (!"ADMIN".equalsIgnoreCase(role)) throw BusinessException.forbidden("Admin only");
    }

    @GetMapping("/audit-logs")
    public List<AuditLog> logs(HttpServletRequest req) {
        requireAdmin(req);
        return audit.findTop100ByOrderByCreatedAtDesc();
    }

    @PostMapping("/audit-logs")
    public AuditLog log(HttpServletRequest req, @RequestBody AuditLog body) {
        requireAdmin(req);
        return audit.save(body);
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard(HttpServletRequest req) {
        requireAdmin(req);
        return Map.of(
                "auditCount", audit.count(),
                "service", "admin-service",
                "message", "Aggregate stats — extend by calling downstream services via WebClient"
        );
    }

    @GetMapping("/health")
    public Map<String, String> health() { return Map.of("status", "UP"); }
}
