package com.globaltrade.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AuthResponse {
    private String token;
    private String tokenType;
    private Long userId;
    private String email;
    private String fullName;
    private String role;
    private String organizationName;
    private Long organizationId;
    private boolean emailVerified;
    private String message;
}
