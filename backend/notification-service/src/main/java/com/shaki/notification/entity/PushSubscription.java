package com.shaki.notification.entity;

import com.shaki.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter
@Entity
@Table(name = "push_subscriptions", indexes = @Index(name = "idx_push_user", columnList = "user_id"))
@NoArgsConstructor @AllArgsConstructor @Builder
public class PushSubscription extends BaseEntity {
    @Column(name = "user_id", length = 36, nullable = false) private String userId;
    @Column(length = 500, unique = true, nullable = false) private String endpoint;
    @Column(length = 400) private String p256dh;
    @Column(length = 200) private String auth;
    private boolean active = true;
}
