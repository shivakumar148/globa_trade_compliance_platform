package com.globaltrade.controller;

import com.globaltrade.dto.AuthResponse;
import com.globaltrade.dto.LoginRequest;
import com.globaltrade.dto.RegisterRequest;
import com.globaltrade.model.User;
import com.globaltrade.repository.UserRepository;
import com.globaltrade.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(@AuthenticationPrincipal User user) {
        if (user == null) return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        return ResponseEntity.ok(Map.of(
                "id", user.getId(),
                "email", user.getEmail(),
                "fullName", user.getFullName(),
                "role", user.getRole().name(),
                "status", user.getStatus().name(),
                "phone", user.getPhone() != null ? user.getPhone() : "",
                "country", user.getCountry() != null ? user.getCountry() : "",
                "organizationId", user.getOrganization() != null ? user.getOrganization().getId() : null,
                "organizationName", user.getOrganization() != null ? user.getOrganization().getName() : null,
                "emailVerified", user.isEmailVerified(),
                "lastLogin", user.getLastLogin()
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        // JWT is stateless; client deletes the token
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        // Simplified: In production, send email with reset token
        return ResponseEntity.ok(Map.of("message", "If an account with that email exists, a reset link has been sent."));
    }
}
