package com.shaki.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SendOtpResponse {
    private boolean success;
    private boolean smsSent;
    private String phone;
    private String demoCode;   // only for local/dev when Twilio fails
    private String error;
}
