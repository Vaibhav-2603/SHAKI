package com.shaki.ride.repository;

import com.shaki.ride.entity.RideLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RideLocationRepository extends JpaRepository<RideLocation, String> {
    List<RideLocation> findByRideIdOrderByCreatedAtAsc(String rideId);
}
