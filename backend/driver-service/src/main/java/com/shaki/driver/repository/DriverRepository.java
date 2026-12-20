package com.shaki.driver.repository;

import com.shaki.driver.entity.Driver;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DriverRepository extends JpaRepository<Driver, String> {
    Optional<Driver> findByPhone(String phone);
    List<Driver> findByStatus(String status);
    List<Driver> findByStatusAndKycStatus(String status, String kycStatus);
}
