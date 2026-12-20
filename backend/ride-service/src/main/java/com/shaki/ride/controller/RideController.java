package com.shaki.ride.controller;

import com.shaki.common.exception.BusinessException;
import com.shaki.ride.dto.CreateRideRequest;
import com.shaki.ride.entity.Ride;
import com.shaki.ride.entity.RideLocation;
import com.shaki.ride.service.RideService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class RideController {

    private final RideService svc;

    /** Accepts BOTH shapes:
     *  Flat camelCase:  { pickupLat, pickupLng, dropLat, dropLng, rideType, ... }
     *  Nested snake:    { pickup:{lat,lng,label}, drop:{lat,lng,label}, ride_type, rider_name, rider_phone, fare, scheduled_for }
     */
    @PostMapping("/rides")
    public Ride create(HttpServletRequest req, @RequestBody Map<String, Object> body) {
        String riderId = firstNonBlank(
                req.getHeader("X-User-Id"),
                str(body.get("rider_id")),
                str(body.get("riderId")),
                str(body.get("rider_phone")),
                str(body.get("riderPhone")),
                "guest-" + UUID.randomUUID().toString().substring(0, 8)
        );
        String phone = firstNonBlank(req.getHeader("X-User-Phone"),
                str(body.get("rider_phone")), str(body.get("riderPhone")));

        CreateRideRequest r = new CreateRideRequest();
        Map<String, Object> pickup = asMap(body.get("pickup"));
        Map<String, Object> drop = asMap(body.get("drop"));

        r.setPickupLat(num(pickup != null ? pickup.get("lat") : body.getOrDefault("pickupLat", body.get("pickup_lat"))));
        r.setPickupLng(num(pickup != null ? pickup.get("lng") : body.getOrDefault("pickupLng", body.get("pickup_lng"))));
        r.setPickupAddress(str(pickup != null ? pickup.get("label") : body.getOrDefault("pickupAddress", body.get("pickup_address"))));

        r.setDropLat(num(drop != null ? drop.get("lat") : body.getOrDefault("dropLat", body.get("drop_lat"))));
        r.setDropLng(num(drop != null ? drop.get("lng") : body.getOrDefault("dropLng", body.get("drop_lng"))));
        r.setDropAddress(str(drop != null ? drop.get("label") : body.getOrDefault("dropAddress", body.get("drop_address"))));

        r.setRideType(str(body.getOrDefault("ride_type", body.get("rideType"))));
        r.setScheduledAt(str(body.getOrDefault("scheduled_for", body.get("scheduledAt"))));
        r.setPaymentMethod(str(body.getOrDefault("payment_method", body.get("paymentMethod"))));
        r.setRiderName(str(body.getOrDefault("rider_name", body.get("riderName"))));

        if (r.getPickupLat() == null || r.getPickupLng() == null || r.getDropLat() == null || r.getDropLng() == null)
            throw BusinessException.badRequest("pickup and drop coordinates are required");

        return svc.createRide(riderId, phone, r);
    }

    @GetMapping("/rides")
    public List<Ride> list(HttpServletRequest req, @RequestParam(required = false) String role,
                           @RequestParam(required = false) String userId) {
        String uid = firstNonBlank(req.getHeader("X-User-Id"), userId);
        if (uid == null) return List.of();
        return "DRIVER".equalsIgnoreCase(role) ? svc.driverRides(uid) : svc.myRides(uid);
    }

    @GetMapping("/rides/{id}")
    public Ride get(@PathVariable String id) { return svc.get(id); }

    /** Accepts lowercase frontend statuses (assigned/tracking/completed/cancelled) and maps to canonical enum. */
    @PatchMapping("/rides/{id}/status")
    public Ride status(@PathVariable String id, @RequestBody Map<String, Object> body) {
        String raw = str(body.get("status"));
        if (raw == null) throw BusinessException.badRequest("status required");
        String canonical = switch (raw.toLowerCase()) {
            case "assigned", "accepted" -> "ACCEPTED";
            case "arrived", "driver_arrived" -> "DRIVER_ARRIVED";
            case "tracking", "ongoing", "started" -> "ONGOING";
            case "completed", "done" -> "COMPLETED";
            case "cancelled", "canceled" -> "CANCELLED";
            case "requested" -> "REQUESTED";
            default -> raw.toUpperCase();
        };
        Map<String, Object> extras = new HashMap<>(body);
        extras.putIfAbsent("reason", body.get("cancellation_reason"));
        return svc.updateStatus(id, canonical, extras);
    }

    @PostMapping("/rides/{id}/location")
    public RideLocation pushLocation(@PathVariable String id, @RequestBody Map<String, Object> body) {
        Double lat = num(body.get("lat"));
        Double lng = num(body.get("lng"));
        if (lat == null || lng == null) throw BusinessException.badRequest("lat/lng required");
        return svc.pushLocation(id, lat, lng, num(body.get("speed")), num(body.get("bearing")));
    }

    @GetMapping("/rides/{id}/track")
    public List<RideLocation> track(@PathVariable String id) { return svc.track(id); }

    @GetMapping("/share/{token}")
    public Ride byShare(@PathVariable String token) { return svc.bySharedToken(token); }

    /* helpers */
    @SuppressWarnings("unchecked")
    private Map<String, Object> asMap(Object o) { return o instanceof Map ? (Map<String, Object>) o : null; }
    private String str(Object o) { return o == null ? null : String.valueOf(o); }
    private Double num(Object o) {
        if (o == null) return null;
        if (o instanceof Number n) return n.doubleValue();
        try { return Double.parseDouble(o.toString()); } catch (Exception e) { return null; }
    }
    private String firstNonBlank(String... xs) {
        for (String s : xs) if (s != null && !s.isBlank()) return s;
        return null;
    }
}
