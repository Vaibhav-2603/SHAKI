package com.shaki.ride.event;

import com.shaki.common.constant.KafkaTopics;
import com.shaki.common.event.DomainEvent;
import com.shaki.ride.repository.RideRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class PaymentEventListener {

    private final RideRepository rides;

    @KafkaListener(topics = KafkaTopics.PAYMENT_COMPLETED, groupId = "ride-service")
    public void onPaymentCompleted(DomainEvent event) {
        try {
            String rideId = (String) event.getPayload().get("rideId");
            if (rideId == null) return;
            rides.findById(rideId).ifPresent(r -> {
                r.setPaymentStatus("PAID");
                rides.save(r);
                log.info("Ride {} marked PAID", rideId);
            });
        } catch (Exception e) { log.warn("payment.completed handling error: {}", e.getMessage()); }
    }
}
