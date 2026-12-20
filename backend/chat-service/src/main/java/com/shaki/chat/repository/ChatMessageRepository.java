package com.shaki.chat.repository;

import com.shaki.chat.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, String> {
    List<ChatMessage> findByRideIdOrderByCreatedAtAsc(String rideId);
}
