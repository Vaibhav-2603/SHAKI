package com.shaki.analytics.event;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.shaki.analytics.entity.AnalyticsEvent;
import com.shaki.analytics.repository.AnalyticsEventRepository;
import com.shaki.common.constant.KafkaTopics;
import com.shaki.common.event.DomainEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class AnalyticsIngestor {

    private final AnalyticsEventRepository repo;
    private final ObjectMapper json = new ObjectMapper();

    @KafkaListener(topics = {
            KafkaTopics.USER_REGISTERED, KafkaTopics.DRIVER_REGISTERED,
            KafkaTopics.RIDE_REQUESTED, KafkaTopics.RIDE_ACCEPTED, KafkaTopics.RIDE_STARTED,
            KafkaTopics.RIDE_COMPLETED, KafkaTopics.RIDE_CANCELLED,
            KafkaTopics.SOS_TRIGGERED, KafkaTopics.PAYMENT_COMPLETED,
            KafkaTopics.KYC_SUBMITTED, KafkaTopics.KYC_APPROVED,
            KafkaTopics.REVIEW_CREATED, KafkaTopics.LOCATION_UPDATED
    }, groupId = "analytics-service")
    public void consume(DomainEvent event) {
        try {
            repo.save(AnalyticsEvent.builder()
                    .eventType(event.getEventType()).aggregateId(event.getAggregateId())
                    .source(event.getSource())
                    .payloadJson(json.writeValueAsString(event.getPayload()))
                    .build());
        } catch (Exception e) { log.warn("Analytics ingest failed: {}", e.getMessage()); }
    }
}
