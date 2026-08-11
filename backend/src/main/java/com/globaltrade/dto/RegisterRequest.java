package com.globaltrade.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank
    private String fullName;

    @Email
    @NotBlank
    private String email;

    @NotBlank
    @Size(min = 8)
    private String password;

    private String phone;
    private String country;
    private String organizationName;
    private String organizationType;
    private String registrationNumber;
    private String taxNumber;
    private String address;
    private String website;
    private String industry;
    private String role;
}
