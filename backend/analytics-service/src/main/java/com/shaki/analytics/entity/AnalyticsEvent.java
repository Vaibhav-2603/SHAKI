package com.shaki.analytics.entity;

import com.shaki.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter
@Entity
@Table(name = "analytics_events", indexes = {
    @Index(name = "idx_ae_type", columnList = "event_type"),
    @Index(name = "idx_ae_agg", columnList = "aggregate_id")
})
@NoArgsConstructor @AllArgsConstructor @Builder
public class AnalyticsEvent extends BaseEntity {
    @Column(name = "event_type", length = 100, nullable = false) private String eventType;
    @Column(name = "aggregate_id", length = 36) private String aggregateId;
    @Column(length = 60) private String source;
    @Column(columnDefinition = "TEXT") private String payloadJson;
}
