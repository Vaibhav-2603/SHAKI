package com.shaki.analytics.repository;

import com.shaki.analytics.entity.AnalyticsEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AnalyticsEventRepository extends JpaRepository<AnalyticsEvent, String> {
    List<AnalyticsEvent> findTop200ByOrderByCreatedAtDesc();
    long countByEventType(String eventType);
}
