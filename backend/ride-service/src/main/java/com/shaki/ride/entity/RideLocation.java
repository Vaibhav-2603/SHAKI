package com.shaki.ride.entity;

import com.shaki.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter
@Entity
@Table(name = "ride_locations", indexes = @Index(name = "idx_rl_ride", columnList = "ride_id"))
@NoArgsConstructor @AllArgsConstructor @Builder
public class RideLocation extends BaseEntity {
    @Column(name = "ride_id", length = 36, nullable = false) private String rideId;
    @Column(nullable = false) private Double lat;
    @Column(nullable = false) private Double lng;
    private Double speed;
    private Double bearing;
}
