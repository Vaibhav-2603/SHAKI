package com.shaki.sos.repository;

import com.shaki.sos.entity.SosAlert;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SosAlertRepository extends JpaRepository<SosAlert, String> {
    List<SosAlert> findByUserIdOrderByCreatedAtDesc(String userId);
    List<SosAlert> findByStatusOrderByCreatedAtDesc(String status);
}
