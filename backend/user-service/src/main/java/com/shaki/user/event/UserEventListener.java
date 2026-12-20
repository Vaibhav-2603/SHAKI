package com.shaki.user.event;

import com.shaki.common.constant.KafkaTopics;
import com.shaki.common.event.DomainEvent;
import com.shaki.user.entity.UserProfile;
import com.shaki.user.repository.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class UserEventListener {

    private final UserProfileRepository repo;

    @KafkaListener(topics = KafkaTopics.USER_REGISTERED, groupId = "user-service")
    public void onUserRegistered(DomainEvent event) {
        try {
            String userId = (String) event.getPayload().get("userId");
            String phone = (String) event.getPayload().get("phone");
            String name = (String) event.getPayload().get("name");
            String email = (String) event.getPayload().get("email");
            if (repo.existsById(userId)) return;
            UserProfile p = UserProfile.builder().phone(phone).name(name).email(email).build();
            p.setId(userId);
            repo.save(p);
            log.info("User profile bootstrapped from auth event: {}", userId);
        } catch (Exception e) {
            log.warn("Failed to process user.registered: {}", e.getMessage());
        }
    }
}