package com.shaki.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthTokenResponse {
    private boolean success;
    private String userId;
    private String phone;
    private String role;
    private String accessToken;
    private String refreshToken;
    private long expiresInMs;
    private boolean newUser;
}
