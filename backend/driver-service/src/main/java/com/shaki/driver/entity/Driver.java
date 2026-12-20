package com.shaki.driver.entity;

import com.shaki.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter
@Entity
@Table(name = "drivers", indexes = {
    @Index(name = "idx_drv_phone", columnList = "phone", unique = true),
    @Index(name = "idx_drv_status", columnList = "status")
})
@NoArgsConstructor @AllArgsConstructor @Builder
public class Driver extends BaseEntity {
    @Column(unique = true, length = 20, nullable = false) private String phone;
    @Column(length = 120, nullable = false) private String name;
    @Column(length = 400) private String photoUrl;

    @Column(length = 20) private String status = "OFFLINE";   // OFFLINE, ONLINE, ON_TRIP
    @Column(length = 20) private String kycStatus = "PENDING";  // PENDING, SUBMITTED, APPROVED, REJECTED

    @Column(nullable = false) private double rating = 4.9;
    @Column(nullable = false) private int totalRides = 0;

    @Column(length = 20) private String vehicleType = "BIKE";
    @Column(length = 20) private String vehicleNumber;
    @Column(length = 60) private String vehicleModel;

    private Double currentLat;
    private Double currentLng;
    private java.time.Instant lastSeenAt;
}
