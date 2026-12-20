package com.shaki.user.controller;

import com.shaki.common.exception.BusinessException;
import com.shaki.user.entity.UserProfile;
import com.shaki.user.repository.UserProfileRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserProfileRepository repo;

    @GetMapping("/me")
    public UserProfile me(HttpServletRequest req) {
        String userId = req.getHeader("X-User-Id");
        if (userId == null) throw BusinessException.unauthorized("Missing X-User-Id");
        return repo.findById(userId).orElseGet(() -> {
            UserProfile p = UserProfile.builder()
                    .phone(req.getHeader("X-User-Phone"))
                    .build();
            p.setId(userId);
            return repo.save(p);
        });
    }

    @PutMapping("/me")
    public UserProfile updateMe(HttpServletRequest req, @RequestBody UserProfile updates) {
        String userId = req.getHeader("X-User-Id");
        UserProfile p = repo.findById(userId).orElseThrow(() -> BusinessException.notFound("user"));
        if (updates.getName() != null) p.setName(updates.getName());
        if (updates.getEmail() != null) p.setEmail(updates.getEmail());
        if (updates.getAvatarUrl() != null) p.setAvatarUrl(updates.getAvatarUrl());
        if (updates.getGender() != null) p.setGender(updates.getGender());
        if (updates.getEmergencyContact1() != null) p.setEmergencyContact1(updates.getEmergencyContact1());
        if (updates.getEmergencyContact1Name() != null) p.setEmergencyContact1Name(updates.getEmergencyContact1Name());
        if (updates.getEmergencyContact2() != null) p.setEmergencyContact2(updates.getEmergencyContact2());
        if (updates.getEmergencyContact2Name() != null) p.setEmergencyContact2Name(updates.getEmergencyContact2Name());
        return repo.save(p);
    }

    @GetMapping("/{id}")
    public UserProfile byId(@PathVariable String id) {
        return repo.findById(id).orElseThrow(() -> BusinessException.notFound("user"));
    }

    @GetMapping("/health")
    public Map<String, String> health() { return Map.of("status", "UP"); }
}
