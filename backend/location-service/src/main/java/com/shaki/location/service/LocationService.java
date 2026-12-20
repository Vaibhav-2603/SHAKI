package com.shaki.location.service;

import com.shaki.common.constant.KafkaTopics;
import com.shaki.common.event.DomainEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.geo.*;
import org.springframework.data.redis.connection.RedisGeoCommands;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class LocationService {

    private static final String DRIVERS_GEO = "shaki:geo:drivers";
    private static final String DRIVER_INFO = "shaki:driver:info:";

    private final StringRedisTemplate redis;

    public void updateDriverLocation(String driverId, double lng, double lat, Map<String, String> info) {
        redis.opsForGeo().add(DRIVERS_GEO, new Point(lng, lat), driverId);
        if (info != null && !info.isEmpty()) redis.opsForHash().putAll(DRIVER_INFO + driverId, info);
    }

    public List<Map<String, Object>> nearbyDrivers(double lng, double lat, double radiusKm, int limit) {
        Circle circle = new Circle(new Point(lng, lat), new Distance(radiusKm, Metrics.KILOMETERS));
        RedisGeoCommands.GeoRadiusCommandArgs args = RedisGeoCommands.GeoRadiusCommandArgs
                .newGeoRadiusArgs().includeCoordinates().includeDistance().sortAscending().limit(limit);
        GeoResults<RedisGeoCommands.GeoLocation<String>> res = redis.opsForGeo().radius(DRIVERS_GEO, circle, args);
        if (res == null) return List.of();
        return res.getContent().stream().<Map<String, Object>>map(g -> {
            RedisGeoCommands.GeoLocation<String> loc = g.getContent();
            Map<String, Object> m = new java.util.HashMap<>();
            m.put("driverId", loc.getName());
            m.put("lat", loc.getPoint().getY());
            m.put("lng", loc.getPoint().getX());
            m.put("distanceKm", g.getDistance().getValue());
            return m;
        }).collect(Collectors.toList());
    }

    public void removeDriver(String driverId) {
        redis.opsForGeo().remove(DRIVERS_GEO, driverId);
        redis.delete(DRIVER_INFO + driverId);
    }

    @KafkaListener(topics = KafkaTopics.LOCATION_UPDATED, groupId = "location-service")
    public void onRideLocation(DomainEvent event) {
        try {
            String rideId = (String) event.getPayload().get("rideId");
            Double lat = ((Number) event.getPayload().get("lat")).doubleValue();
            Double lng = ((Number) event.getPayload().get("lng")).doubleValue();
            redis.opsForGeo().add("shaki:geo:rides", new Point(lng, lat), rideId);
        } catch (Exception e) { log.debug("location.updated cache miss: {}", e.getMessage()); }
    }
}
