package com.shaki.auth.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class VerifyOtpRequest {
    @NotBlank private String phone;
    @NotBlank private String code;
    private String role;
    private String name;   // optional — only present on the Register flow
    private String email;  // optional — only present on the Register flow

}
