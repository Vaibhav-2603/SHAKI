package com.shaki.driver.event;

import com.shaki.common.constant.KafkaTopics;
import com.shaki.common.event.DomainEvent;
import com.shaki.driver.entity.Driver;
import com.shaki.driver.repository.DriverRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class DriverEventListener {

    private final DriverRepository repo;

    @KafkaListener(topics = KafkaTopics.KYC_APPROVED, groupId = "driver-service")
    public void onKycApproved(DomainEvent event) {
        String driverId = (String) event.getPayload().get("driverId");
        repo.findById(driverId).ifPresent(d -> {
            d.setKycStatus("APPROVED");
            repo.save(d);
            log.info("Driver {} KYC approved", driverId);
        });
    }

    @KafkaListener(topics = KafkaTopics.RIDE_COMPLETED, groupId = "driver-service")
    public void onRideCompleted(DomainEvent event) {
        String driverId = (String) event.getPayload().get("driverId");
        if (driverId == null) return;
        repo.findById(driverId).ifPresent(d -> {
            d.setTotalRides(d.getTotalRides() + 1);
            d.setStatus("ONLINE");
            repo.save(d);
        });
    }
}
