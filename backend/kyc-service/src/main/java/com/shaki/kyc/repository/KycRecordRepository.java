package com.shaki.kyc.repository;

import com.shaki.kyc.entity.KycRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface KycRecordRepository extends JpaRepository<KycRecord, String> {
    Optional<KycRecord> findByDriverId(String driverId);
}
