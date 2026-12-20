package com.shaki.ride.repository;

import com.shaki.ride.entity.Ride;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RideRepository extends JpaRepository<Ride, String> {
    List<Ride> findByRiderIdOrderByCreatedAtDesc(String riderId);
    List<Ride> findByDriverIdOrderByCreatedAtDesc(String driverId);
    Optional<Ride> findByShareToken(String token);
    List<Ride> findByStatus(String status);
}
