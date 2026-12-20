package com.shaki.ride.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateRideRequest {
    @NotNull private Double pickupLat;
    @NotNull private Double pickupLng;
    private String pickupAddress;

    @NotNull private Double dropLat;
    @NotNull private Double dropLng;
    private String dropAddress;

    private String rideType;         // BIKE / AUTO / CAB
    private String scheduledAt;      // ISO-8601 optional
    private String paymentMethod;    // WALLET/CARD/UPI/CASH
    private String riderName;
}
