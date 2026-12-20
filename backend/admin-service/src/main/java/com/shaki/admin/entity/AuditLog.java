package com.shaki.admin.entity;

import com.shaki.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter
@Entity
@Table(name = "audit_logs", indexes = @Index(name = "idx_audit_actor", columnList = "actor_id"))
@NoArgsConstructor @AllArgsConstructor @Builder
public class AuditLog extends BaseEntity {
    @Column(name = "actor_id", length = 36) private String actorId;
    @Column(length = 60) private String action;
    @Column(length = 60) private String resource;
    @Column(length = 36) private String resourceId;
    @Column(length = 2000) private String details;
}
