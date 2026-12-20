package com.shaki.auth.controller;

import com.shaki.auth.dto.*;
import com.shaki.auth.service.OtpService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AuthController {

    private final OtpService otpService;

    @PostMapping("/otp/send")
    public SendOtpResponse sendOtp(@Valid @RequestBody SendOtpRequest req) {
        return otpService.sendOtp(req);
    }

    @PostMapping("/otp/verify")
    public AuthTokenResponse verifyOtp(@Valid @RequestBody VerifyOtpRequest req) {
        return otpService.verifyOtp(req);
    }

    @PostMapping("/auth/refresh")
    public AuthTokenResponse refresh(@RequestBody Map<String, String> body) {
        return otpService.refresh(body.get("refreshToken"));
    }

    @GetMapping("/auth/health")
    public Map<String, Object> health() {
        return Map.of("service", "auth-service", "status", "UP");
    }
}
