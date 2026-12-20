package com.shaki.notification.event;

import com.shaki.common.constant.KafkaTopics;
import com.shaki.common.event.DomainEvent;
import com.shaki.notification.service.WebPushService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class NotificationEventListener {

    private final WebPushService push;

    @KafkaListener(topics = KafkaTopics.RIDE_ACCEPTED, groupId = "notification-service")
    public void onRideAccepted(DomainEvent event) {
        String riderId = (String) event.getPayload().get("riderId");
        push.sendToUser(riderId, "Ride accepted", "Your driver is on the way!", event.getPayload());
    }

    @KafkaListener(topics = KafkaTopics.RIDE_STARTED, groupId = "notification-service")
    public void onRideStarted(DomainEvent event) {
        String riderId = (String) event.getPayload().get("riderId");
        push.sendToUser(riderId, "Ride started", "Enjoy your journey — stay safe!", event.getPayload());
    }

    @KafkaListener(topics = KafkaTopics.SOS_TRIGGERED, groupId = "notification-service")
    public void onSos(DomainEvent event) {
        String userId = (String) event.getPayload().get("userId");
        push.sendToUser(userId, "SOS activated", "Emergency contacts notified.", event.getPayload());
    }

    @KafkaListener(topics = KafkaTopics.PAYMENT_COMPLETED, groupId = "notification-service")
    public void onPayment(DomainEvent event) {
        String userId = (String) event.getPayload().get("userId");
        push.sendToUser(userId, "Payment successful", "Thanks — see you on your next ride!", event.getPayload());
    }
}
