package com.shaki.review.repository;

import com.shaki.review.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, String> {
    List<Review> findByTargetIdOrderByCreatedAtDesc(String targetId);
    List<Review> findByRideId(String rideId);
}
