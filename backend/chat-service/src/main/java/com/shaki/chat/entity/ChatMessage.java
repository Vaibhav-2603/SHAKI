package com.shaki.chat.entity;

import com.shaki.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter
@Entity
@Table(name = "chat_messages", indexes = @Index(name = "idx_chat_ride", columnList = "ride_id"))
@NoArgsConstructor @AllArgsConstructor @Builder
public class ChatMessage extends BaseEntity {
    @Column(name = "ride_id", length = 36, nullable = false) private String rideId;
    @Column(name = "sender_id", length = 36, nullable = false) private String senderId;
    @Column(name = "sender_role", length = 20, nullable = false) private String senderRole; // RIDER, DRIVER
    @Column(name = "text_body", length = 2000, nullable = false) private String text;
}
