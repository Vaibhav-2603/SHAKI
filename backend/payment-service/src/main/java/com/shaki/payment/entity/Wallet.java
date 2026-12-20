package com.shaki.payment.entity;

import com.shaki.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter
@Entity
@Table(name = "wallets", indexes = @Index(name = "idx_wallet_user", columnList = "user_id", unique = true))
@NoArgsConstructor @AllArgsConstructor @Builder
public class Wallet extends BaseEntity {
    @Column(name = "user_id", length = 36, unique = true, nullable = false) private String userId;
    @Column(nullable = false) private double balance = 0.0;
    @Column(length = 8) private String currency = "INR";
}
