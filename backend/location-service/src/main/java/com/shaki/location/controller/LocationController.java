package com.shaki.location.controller;

import com.shaki.common.exception.BusinessException;
import com.shaki.location.service.LocationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/locations")
@RequiredArgsConstructor
public class LocationController {

    private final LocationService svc;

    @PostMapping("/driver")
    public Map<String, Object> update(@RequestBody Map<String, Object> body) {
        String id = (String) body.get("driverId");
        Double lat = num(body.get("lat"));
        Double lng = num(body.get("lng"));
        if (id == null || lat == null || lng == null) throw BusinessException.badRequest("driverId/lat/lng required");
        Map<String, String> info = Map.of(
                "vehicleType", body.getOrDefault("vehicleType", "BIKE").toString(),
                "status", body.getOrDefault("status", "ONLINE").toString()
        );
        svc.updateDriverLocation(id, lng, lat, info);
        return Map.of("success", true);
    }

    @GetMapping("/drivers/nearby")
    public List<Map<String, Object>> nearby(
            @RequestParam double lat,
            @RequestParam double lng,
            @RequestParam(defaultValue = "5") double radiusKm,
            @RequestParam(defaultValue = "20") int limit) {
        return svc.nearbyDrivers(lng, lat, radiusKm, limit);
    }

    @DeleteMapping("/driver/{id}")
    public Map<String, Object> remove(@PathVariable String id) {
        svc.removeDriver(id);
        return Map.of("success", true);
    }

    @GetMapping("/health")
    public Map<String, String> health() { return Map.of("status", "UP"); }

    private Double num(Object o) {
        if (o == null) return null;
        if (o instanceof Number n) return n.doubleValue();
        try { return Double.parseDouble(o.toString()); } catch (Exception e) { return null; }
    }
}
