package com.shaki.payment.controller;

import com.shaki.common.exception.BusinessException;
import com.shaki.payment.entity.Wallet;
import com.shaki.payment.service.PaymentService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService svc;

    @GetMapping("/payments/config")
    public Map<String, Object> config() { return svc.config(); }

    @PostMapping("/payments/create-order")
    public Map<String, Object> createOrder(HttpServletRequest req, @RequestBody Map<String, Object> body) throws Exception {
        String userId = firstNonBlank(
                req.getHeader("X-User-Id"),
                str(body.get("user_id")), str(body.get("userId")),
                "guest"
        );
        Object amountObj = body.get("amount");
        if (amountObj == null) throw BusinessException.badRequest("amount required");
        double amount = ((Number) amountObj).doubleValue();
        String kind = str(body.getOrDefault("kind", body.getOrDefault("purpose", "RIDE")));
        if ("wallet_topup".equalsIgnoreCase(kind) || "wallet".equalsIgnoreCase(kind)) kind = "WALLET_TOPUP";
        String rideId = str(body.getOrDefault("ride_id", body.get("rideId")));
        return svc.createOrder(userId, amount, kind, rideId);
    }

    private String str(Object o) { return o == null ? null : String.valueOf(o); }
    private String firstNonBlank(String... xs) {
        for (String s : xs) if (s != null && !s.isBlank()) return s;
        return null;
    }

    @PostMapping("/payments/verify")
    public Map<String, Object> verify(@RequestBody Map<String, String> body) {
        return svc.verifyAndFinalize(
                body.get("razorpay_order_id"),
                body.get("razorpay_payment_id"),
                body.get("razorpay_signature")
        );
    }

    @PostMapping("/payments/webhook")
    public Map<String, Object> webhook(@RequestBody String payload,
                                       @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature) {
        svc.processWebhook(payload, signature == null ? "" : signature);
        return Map.of("received", true);
    }

    @GetMapping("/wallet/{userId}")
    public Wallet wallet(@PathVariable String userId) { return svc.wallet(userId); }

    @GetMapping("/payments/health")
    public Map<String, String> health() { return Map.of("status", "UP"); }
}
