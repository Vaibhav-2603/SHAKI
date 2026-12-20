package com.shaki.review.entity;

import com.shaki.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter
@Entity
@Table(name = "reviews", indexes = {
    @Index(name = "idx_rev_ride", columnList = "ride_id"),
    @Index(name = "idx_rev_target", columnList = "target_id")
})
@NoArgsConstructor @AllArgsConstructor @Builder
public class Review extends BaseEntity {
    @Column(name = "ride_id", length = 36, nullable = false) private String rideId;
    @Column(name = "reviewer_id", length = 36, nullable = false) private String reviewerId;
    @Column(name = "reviewer_role", length = 20, nullable = false) private String reviewerRole;
    @Column(name = "target_id", length = 36, nullable = false) private String targetId;
    @Column(nullable = false) private int rating;      // 1..5
    @Column(length = 1000) private String comment;
}
