package com.shaki.sos.entity;

import com.shaki.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter
@Entity
@Table(name = "sos_alerts", indexes = @Index(name = "idx_sos_user", columnList = "user_id"))
@NoArgsConstructor @AllArgsConstructor @Builder
public class SosAlert extends BaseEntity {
    @Column(name = "user_id", length = 36, nullable = false) private String userId;
    @Column(name = "ride_id", length = 36) private String rideId;
    @Column(name = "rider_name", length = 120) private String riderName;

    @Column(nullable = false) private double lat;
    @Column(nullable = false) private double lng;

    @Column(length = 400) private String mapsLink;
    @Column(length = 1000) private String contactsSent;
    @Column(length = 20) private String status = "TRIGGERED";  // TRIGGERED, RESOLVED
}
