package com.shaki.ride.entity;

import com.shaki.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.Map;

@Getter @Setter
@Entity
@Table(name = "rides", indexes = {
    @Index(name = "idx_ride_rider", columnList = "rider_id"),
    @Index(name = "idx_ride_driver", columnList = "driver_id"),
    @Index(name = "idx_ride_share", columnList = "share_token", unique = true),
    @Index(name = "idx_ride_status", columnList = "status")
})
@NoArgsConstructor @AllArgsConstructor @Builder
public class Ride extends BaseEntity {

    @Column(name = "rider_id", length = 36, nullable = false) private String riderId;
    @Column(name = "rider_name", length = 120) private String riderName;
    @Column(name = "rider_phone", length = 20) private String riderPhone;

    @Column(name = "driver_id", length = 36) private String driverId;
    @Column(name = "driver_name", length = 120) private String driverName;
    @Column(name = "driver_phone", length = 20) private String driverPhone;
    @Column(name = "driver_rating") private Double driverRating;
    @Column(name = "vehicle_number", length = 20) private String vehicleNumber;

    @Column(nullable = false) private Double pickupLat;
    @Column(nullable = false) private Double pickupLng;
    @Column(length = 400) private String pickupAddress;

    @Column(nullable = false) private Double dropLat;
    @Column(nullable = false) private Double dropLng;
    @Column(length = 400) private String dropAddress;

    @Column(length = 20, nullable = false) private String status = "REQUESTED";
    // REQUESTED, ACCEPTED, DRIVER_ARRIVED, ONGOING, COMPLETED, CANCELLED

    @Column(name = "share_token", length = 32, unique = true) private String shareToken;
    @Column(name = "otp_code", length = 6) private String otpCode;

    private Double distanceKm;
    private Integer durationMinutes;
    private Double fare;
    @Column(length = 20) private String paymentStatus = "PENDING";  // PENDING, PAID, FAILED
    @Column(length = 20) private String paymentMethod;  // WALLET, CARD, UPI, CASH

    @Column(length = 20) private String rideType = "BIKE";  // BIKE, AUTO, CAB

    private Instant scheduledAt;
    private Instant acceptedAt;
    private Instant startedAt;
    private Instant completedAt;
    private Instant cancelledAt;

    @Column(length = 400) private String cancellationReason;

    /* Transient response fields for frontend compatibility */
    @jakarta.persistence.Transient private Integer etaMin;
    @jakarta.persistence.Transient private Map<String, Double> driverPosition;
}
