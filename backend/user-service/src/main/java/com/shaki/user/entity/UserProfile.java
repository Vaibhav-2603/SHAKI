package com.shaki.user.entity;

import com.shaki.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter
@Entity
@Table(name = "users", indexes = @Index(name = "idx_users_phone", columnList = "phone", unique = true))
@NoArgsConstructor @AllArgsConstructor @Builder
public class UserProfile extends BaseEntity {
    @Column(unique = true, length = 20, nullable = false) private String phone;
    @Column(length = 120) private String name;
    @Column(length = 120) private String email;
    @Column(length = 400) private String avatarUrl;
    @Column(length = 20) private String gender;
    @Column(name = "referral_code", length = 20) private String referralCode;

    // safety
    @Column(name = "emergency_contact_1", length = 20) private String emergencyContact1;
    @Column(name = "emergency_contact_1_name", length = 120) private String emergencyContact1Name;
    @Column(name = "emergency_contact_2", length = 20) private String emergencyContact2;
    @Column(name = "emergency_contact_2_name", length = 120) private String emergencyContact2Name;

    private boolean active = true;
}
