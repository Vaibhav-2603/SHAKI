package com.shaki.payment.entity;

import com.shaki.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter
@Entity
@Table(name = "payments", indexes = {
    @Index(name = "idx_pay_user", columnList = "user_id"),
    @Index(name = "idx_pay_ride", columnList = "ride_id"),
    @Index(name = "idx_pay_order", columnList = "order_id", unique = true)
})
@NoArgsConstructor @AllArgsConstructor @Builder
public class Payment extends BaseEntity {
    @Column(name = "user_id", length = 36, nullable = false) private String userId;
    @Column(name = "ride_id", length = 36) private String rideId;

    @Column(name = "order_id", length = 60, unique = true) private String orderId;
    @Column(name = "payment_id", length = 60) private String paymentId;

    @Column(nullable = false) private double amount;
    @Column(length = 8) private String currency = "INR";

    @Column(length = 20, nullable = false) private String status = "CREATED";
    // CREATED, PAID, FAILED, REFUNDED
    @Column(length = 20) private String kind = "RIDE";     // RIDE, WALLET_TOPUP
    @Column(length = 400) private String note;
}
