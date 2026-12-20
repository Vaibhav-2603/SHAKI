package com.shaki.ride.service;

import com.shaki.common.constant.KafkaTopics;
import com.shaki.common.event.DomainEvent;
import com.shaki.common.exception.BusinessException;
import com.shaki.ride.dto.CreateRideRequest;
import com.shaki.ride.entity.Ride;
import com.shaki.ride.entity.RideLocation;
import com.shaki.ride.repository.RideLocationRepository;
import com.shaki.ride.repository.RideRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;

@Slf4j
@Service
@RequiredArgsConstructor
public class RideService {

    private final RideRepository rides;
    private final RideLocationRepository locations;
    private final KafkaTemplate<String, Object> kafka;

    @Value("${shaki.ride.base-fare:30}") private double baseFare;
    @Value("${shaki.ride.per-km:12}") private double perKm;
    @Value("${shaki.ride.per-min:2}") private double perMin;

    @Transactional
    public Ride createRide(String riderId, String riderPhone, CreateRideRequest req) {
        double distanceKm = haversine(req.getPickupLat(), req.getPickupLng(), req.getDropLat(), req.getDropLng());
        int durationMin = (int) Math.max(3, Math.round(distanceKm * 2.5));
        double fare = round2(baseFare + distanceKm * perKm + durationMin * perMin);

        Ride ride = Ride.builder()
                .riderId(riderId).riderPhone(riderPhone).riderName(req.getRiderName())
                .pickupLat(req.getPickupLat()).pickupLng(req.getPickupLng()).pickupAddress(req.getPickupAddress())
                .dropLat(req.getDropLat()).dropLng(req.getDropLng()).dropAddress(req.getDropAddress())
                .rideType(req.getRideType() == null ? "BIKE" : req.getRideType())
                .status("REQUESTED")
                .shareToken(UUID.randomUUID().toString().replace("-", "").substring(0, 12))
                .otpCode(String.valueOf(ThreadLocalRandom.current().nextInt(1000, 9999)))
                .distanceKm(round2(distanceKm))
                .durationMinutes(durationMin)
                .fare(fare)
                .paymentMethod(req.getPaymentMethod() == null ? "CASH" : req.getPaymentMethod())
                .paymentStatus("PENDING")
                .scheduledAt(parseInstant(req.getScheduledAt()))
                .build();

        Ride saved = rides.save(ride);

        Map<String, Object> payload = new HashMap<>();
        payload.put("rideId", saved.getId());
        payload.put("riderId", riderId);
        payload.put("pickupLat", saved.getPickupLat());
        payload.put("pickupLng", saved.getPickupLng());
        payload.put("dropLat", saved.getDropLat());
        payload.put("dropLng", saved.getDropLng());
        payload.put("rideType", saved.getRideType());
        publish(KafkaTopics.RIDE_REQUESTED, saved.getId(), payload);

        return saved;
    }

    public Ride get(String id) {
        Ride r = rides.findById(id).orElseThrow(() -> BusinessException.notFound("ride"));
        return decorate(r);
    }

    private Ride decorate(Ride r) {
        // populate driver_position from most recent RideLocation
        var recent = locations.findByRideIdOrderByCreatedAtAsc(r.getId());
        if (!recent.isEmpty()) {
            var last = recent.get(recent.size() - 1);
            r.setDriverPosition(java.util.Map.of("lat", last.getLat(), "lng", last.getLng()));
        } else if (r.getPickupLat() != null && r.getPickupLng() != null && r.getDriverId() != null) {
            r.setDriverPosition(java.util.Map.of("lat", r.getPickupLat(), "lng", r.getPickupLng()));
        }
        r.setEtaMin(r.getDurationMinutes() == null ? 5 : r.getDurationMinutes());
        return r;
    }

    public List<Ride> myRides(String riderId) { return rides.findByRiderIdOrderByCreatedAtDesc(riderId); }
    public List<Ride> driverRides(String driverId) { return rides.findByDriverIdOrderByCreatedAtDesc(driverId); }

    @Transactional
    public Ride updateStatus(String id, String newStatus, Map<String, Object> extras) {
        Ride r = get(id);
        String old = r.getStatus();
        r.setStatus(newStatus);
        Instant now = Instant.now();

        switch (newStatus) {
            case "ACCEPTED" -> {
                r.setAcceptedAt(now);
                if (extras != null) {
                    r.setDriverId(str(extras.get("driverId")));
                    r.setDriverName(str(extras.get("driverName")));
                    r.setDriverPhone(str(extras.get("driverPhone")));
                    r.setVehicleNumber(str(extras.get("vehicleNumber")));
                    Object rating = extras.get("driverRating");
                    if (rating instanceof Number n) r.setDriverRating(n.doubleValue());
                }
                publish(KafkaTopics.RIDE_ACCEPTED, r.getId(), Map.of(
                        "rideId", r.getId(), "riderId", r.getRiderId(),
                        "driverId", r.getDriverId() == null ? "" : r.getDriverId()));
            }
            case "ONGOING" -> {
                r.setStartedAt(now);
                publish(KafkaTopics.RIDE_STARTED, r.getId(),
                        Map.of("rideId", r.getId(), "riderId", r.getRiderId()));
            }
            case "COMPLETED" -> {
                r.setCompletedAt(now);
                publish(KafkaTopics.RIDE_COMPLETED, r.getId(), Map.of(
                        "rideId", r.getId(), "riderId", r.getRiderId(),
                        "driverId", r.getDriverId() == null ? "" : r.getDriverId(),
                        "fare", r.getFare() == null ? 0 : r.getFare()));
            }
            case "CANCELLED" -> {
                r.setCancelledAt(now);
                if (extras != null && extras.get("reason") != null) r.setCancellationReason(str(extras.get("reason")));
                publish(KafkaTopics.RIDE_CANCELLED, r.getId(),
                        Map.of("rideId", r.getId(), "riderId", r.getRiderId(), "reason",
                                r.getCancellationReason() == null ? "" : r.getCancellationReason()));
            }
            default -> log.debug("Status {} -> {}", old, newStatus);
        }

        return rides.save(r);
    }

    @Transactional
    public RideLocation pushLocation(String rideId, double lat, double lng, Double speed, Double bearing) {
        rides.findById(rideId).orElseThrow(() -> BusinessException.notFound("ride"));
        RideLocation rl = RideLocation.builder().rideId(rideId).lat(lat).lng(lng).speed(speed).bearing(bearing).build();
        RideLocation saved = locations.save(rl);
        publish(KafkaTopics.LOCATION_UPDATED, rideId,
                Map.of("rideId", rideId, "lat", lat, "lng", lng));
        return saved;
    }

    public List<RideLocation> track(String rideId) { return locations.findByRideIdOrderByCreatedAtAsc(rideId); }

    public Ride bySharedToken(String token) {
        Ride r = rides.findByShareToken(token).orElseThrow(() -> BusinessException.notFound("share link"));
        return decorate(r);
    }

    /* -------- helpers -------- */

    private double haversine(double lat1, double lng1, double lat2, double lng2) {
        double R = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lng2 - lng1);
        double a = Math.sin(dLat/2) * Math.sin(dLat/2)
                 + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                 * Math.sin(dLon/2) * Math.sin(dLon/2);
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    private double round2(double v) { return Math.round(v * 100.0) / 100.0; }

    private Instant parseInstant(String s) {
        try { return s == null || s.isBlank() ? null : Instant.parse(s); }
        catch (Exception e) { return null; }
    }

    private String str(Object o) { return o == null ? null : o.toString(); }

    private void publish(String topic, String key, Map<String, Object> payload) {
        try {
            kafka.send(topic, key, DomainEvent.builder()
                    .eventId(UUID.randomUUID().toString()).eventType(topic)
                    .aggregateId(key).source("ride-service").occurredAt(Instant.now())
                    .payload(payload).build());
        } catch (Exception e) { log.warn("Kafka publish {} failed: {}", topic, e.getMessage()); }
    }
}
