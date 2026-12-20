package com.shaki.auth.entity;

import com.shaki.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@Entity
@Table(name = "auth_accounts", indexes = @Index(name = "idx_phone", columnList = "phone", unique = true))
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthAccount extends BaseEntity {
    @Column(nullable = false, unique = true, length = 20)
    private String phone;

    @Column(nullable = false, length = 20)
    private String role;

    @Column(name = "user_id", length = 36)
    private String userId;

    @Column(name = "last_login_at")
    private java.time.Instant lastLoginAt;

    private boolean active = true;
}
