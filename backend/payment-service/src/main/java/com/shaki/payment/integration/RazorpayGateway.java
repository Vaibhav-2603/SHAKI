package com.shaki.payment.integration;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class RazorpayGateway {

    @Value("${shaki.razorpay.key-id}") private String keyId;
    @Value("${shaki.razorpay.key-secret}") private String keySecret;
    @Value("${shaki.razorpay.webhook-secret:}") private String webhookSecret;
    @Value("${shaki.razorpay.currency:INR}") private String currency;

    private RazorpayClient client;

    @PostConstruct
    public void init() {
        try {
            client = new RazorpayClient(keyId, keySecret);
            log.info("Razorpay client initialized ({})", keyId);
        } catch (Exception e) {
            log.error("Razorpay init failed: {}", e.getMessage());
        }
    }

    public String getKeyId() { return keyId; }
    public String getCurrency() { return currency; }

    public Order createOrder(double amountRupees, String receipt) throws Exception {
        JSONObject req = new JSONObject();
        req.put("amount", Math.round(amountRupees * 100));  // paise
        req.put("currency", currency);
        req.put("receipt", receipt);
        req.put("payment_capture", 1);
        return client.orders.create(req);
    }

    public boolean verifySignature(String orderId, String paymentId, String signature) {
        try {
            JSONObject opts = new JSONObject();
            opts.put("razorpay_order_id", orderId);
            opts.put("razorpay_payment_id", paymentId);
            opts.put("razorpay_signature", signature);
            return Utils.verifyPaymentSignature(opts, keySecret);
        } catch (Exception e) {
            log.warn("Signature verify failed: {}", e.getMessage());
            return false;
        }
    }

    public boolean verifyWebhookSignature(String payload, String signature) {
        try {
            if (webhookSecret == null || webhookSecret.isBlank()) return true; // no-secret mode
            return Utils.verifyWebhookSignature(payload, signature, webhookSecret);
        } catch (Exception e) {
            log.warn("Webhook signature verify failed: {}", e.getMessage());
            return false;
        }
    }
}
