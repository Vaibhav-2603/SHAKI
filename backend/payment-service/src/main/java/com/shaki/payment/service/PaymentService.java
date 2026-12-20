package com.shaki.payment.service;

import com.shaki.common.constant.KafkaTopics;
import com.shaki.common.event.DomainEvent;
import com.shaki.common.exception.BusinessException;
import com.shaki.payment.entity.Payment;
import com.shaki.payment.entity.Wallet;
import com.shaki.payment.integration.RazorpayGateway;
import com.shaki.payment.repository.PaymentRepository;
import com.shaki.payment.repository.WalletRepository;
import com.razorpay.Order;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository payments;
    private final WalletRepository wallets;
    private final RazorpayGateway gateway;
    private final KafkaTemplate<String, Object> kafka;

    public Map<String, Object> config() {
        return Map.of("key_id", gateway.getKeyId(), "currency", gateway.getCurrency());
    }

    @Transactional
    public Map<String, Object> createOrder(String userId, double amount, String kind, String rideId) throws Exception {
        Order o = gateway.createOrder(amount, "shaki_" + UUID.randomUUID().toString().substring(0, 8));
        Payment p = Payment.builder()
                .userId(userId).rideId(rideId)
                .orderId(o.get("id")).amount(amount).currency(gateway.getCurrency())
                .status("CREATED").kind(kind == null ? "RIDE" : kind).build();
        payments.save(p);
        return Map.of(
                "order_id", o.get("id"),
                "amount", ((Number) o.get("amount")).longValue(),
                "amount_paise", ((Number) o.get("amount")).longValue(),
                "currency", (String) o.get("currency"),
                "key_id", gateway.getKeyId()
        );
    }

    @Transactional
    public Map<String, Object> verifyAndFinalize(String orderId, String paymentId, String signature) {
        if (!gateway.verifySignature(orderId, paymentId, signature))
            throw BusinessException.badRequest("Invalid Razorpay signature");
        Payment p = payments.findByOrderId(orderId)
                .orElseThrow(() -> BusinessException.notFound("payment"));
        boolean already = "PAID".equals(p.getStatus());
        if (!already) {
            p.setPaymentId(paymentId);
            p.setStatus("PAID");
            payments.save(p);
            applyPaymentSuccess(p);
        }
        Map<String, Object> out = new java.util.HashMap<>();
        out.put("success", true);
        out.put("razorpay_payment_id", paymentId);
        out.put("already_paid", already);
        out.put("kind", p.getKind());
        if ("WALLET_TOPUP".equals(p.getKind())) {
            Wallet w = wallet(p.getUserId());
            out.put("new_wallet_balance", w.getBalance());
        }
        return out;
    }

    @Transactional
    public Wallet wallet(String userId) {
        return wallets.findByUserId(userId).orElseGet(() -> {
            Wallet w = Wallet.builder().userId(userId).balance(0).currency("INR").build();
            return wallets.save(w);
        });
    }

    @Transactional
    protected void applyPaymentSuccess(Payment p) {
        if ("WALLET_TOPUP".equals(p.getKind())) {
            Wallet w = wallet(p.getUserId());
            w.setBalance(w.getBalance() + p.getAmount());
            wallets.save(w);
        }
        Map<String, Object> payload = Map.of(
                "paymentId", p.getId(),
                "userId", p.getUserId(),
                "rideId", p.getRideId() == null ? "" : p.getRideId(),
                "amount", p.getAmount(),
                "kind", p.getKind()
        );
        kafka.send(KafkaTopics.PAYMENT_COMPLETED, p.getId(), DomainEvent.builder()
                .eventId(UUID.randomUUID().toString()).eventType(KafkaTopics.PAYMENT_COMPLETED)
                .aggregateId(p.getId()).source("payment-service").occurredAt(Instant.now())
                .payload(payload).build());
    }

    @Transactional
    public void processWebhook(String payload, String signature) {
        if (!gateway.verifyWebhookSignature(payload, signature)) {
            log.warn("Webhook signature invalid");
            throw BusinessException.badRequest("Invalid webhook signature");
        }
        org.json.JSONObject json = new org.json.JSONObject(payload);
        String event = json.optString("event");
        if (!"payment.captured".equals(event)) {
            log.info("Ignoring webhook event {}", event);
            return;
        }
        org.json.JSONObject entity = json.getJSONObject("payload")
                .getJSONObject("payment").getJSONObject("entity");
        String orderId = entity.optString("order_id");
        String paymentId = entity.optString("id");
        Payment p = payments.findByOrderId(orderId).orElse(null);
        if (p == null) { log.warn("Webhook for unknown order {}", orderId); return; }
        if ("PAID".equals(p.getStatus())) return;
        p.setPaymentId(paymentId);
        p.setStatus("PAID");
        payments.save(p);
        applyPaymentSuccess(p);
    }
}
