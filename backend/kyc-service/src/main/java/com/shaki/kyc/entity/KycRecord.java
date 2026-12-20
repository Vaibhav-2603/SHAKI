package com.shaki.kyc.entity;

import com.shaki.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter
@Entity
@Table(name = "kyc_records", indexes = @Index(name = "idx_kyc_driver", columnList = "driver_id", unique = true))
@NoArgsConstructor @AllArgsConstructor @Builder
public class KycRecord extends BaseEntity {
    @Column(name = "driver_id", length = 36, nullable = false, unique = true) private String driverId;
    @Column(length = 20, nullable = false) private String status = "PENDING";  // PENDING, SUBMITTED, APPROVED, REJECTED
    @Column(length = 400) private String rejectionReason;

    @Column(length = 400) private String aadhaarPath;
    @Column(length = 400) private String panPath;
    @Column(length = 400) private String licensePath;
    @Column(length = 400) private String rcPath;
    @Column(length = 400) private String selfiePath;

    private Double faceMatchScore;
    private boolean faceMatchPassed;
    @Column(length = 2000) private String faceMatchExplanation;
}
