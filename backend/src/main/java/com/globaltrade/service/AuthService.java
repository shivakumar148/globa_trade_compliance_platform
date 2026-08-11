package com.globaltrade.service;

import com.globaltrade.dto.AuthResponse;
import com.globaltrade.dto.LoginRequest;
import com.globaltrade.dto.RegisterRequest;
import com.globaltrade.model.Organization;
import com.globaltrade.model.User;
import com.globaltrade.repository.OrganizationRepository;
import com.globaltrade.repository.UserRepository;
import com.globaltrade.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final AuditService auditService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        // Create or find organization
        Organization org = null;
        if (request.getOrganizationName() != null && !request.getOrganizationName().isBlank()) {
            org = Organization.builder()
                    .name(request.getOrganizationName())
                    .type(parseOrgType(request.getOrganizationType()))
                    .registrationNumber(request.getRegistrationNumber())
                    .taxNumber(request.getTaxNumber())
                    .address(request.getAddress())
                    .website(request.getWebsite())
                    .industry(request.getIndustry())
                    .country(request.getCountry())
                    .email(request.getEmail())
                    .phone(request.getPhone())
                    .reputationScore(75.0)
                    .totalComplaints(0)
                    .resolvedComplaints(0)
                    .build();
            org = organizationRepository.save(org);
        }

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .country(request.getCountry())
                .role(parseRole(request.getRole()))
                .status(User.AccountStatus.ACTIVE) // Auto-activate for demo; in prod: PENDING_VERIFICATION
                .emailVerified(true)               // Auto-verify for demo
                .emailVerificationToken(UUID.randomUUID().toString())
                .organization(org)
                .build();

        user = userRepository.save(user);
        auditService.log(user, null, "USER_REGISTERED", "New user registered: " + user.getEmail());

        String token = tokenProvider.generateToken(user.getEmail(), user.getRole().name(), user.getId());

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .userId(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole().name())
                .organizationName(org != null ? org.getName() : null)
                .organizationId(org != null ? org.getId() : null)
                .emailVerified(user.isEmailVerified())
                .message("Registration successful. Welcome to GlobalTrade Resolve!")
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        // Check account lock
        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(LocalDateTime.now())) {
            throw new RuntimeException("Account is temporarily locked. Try again later.");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            // Increment failed attempts
            user.setFailedLoginAttempts(user.getFailedLoginAttempts() + 1);
            if (user.getFailedLoginAttempts() >= 5) {
                user.setLockedUntil(LocalDateTime.now().plusMinutes(30));
            }
            userRepository.save(user);
            throw new RuntimeException("Invalid email or password");
        }

        if (user.getStatus() == User.AccountStatus.SUSPENDED) {
            throw new RuntimeException("Account suspended. Contact support.");
        }

        // Reset failed attempts on successful login
        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        auditService.log(user, null, "USER_LOGIN", "User logged in: " + user.getEmail());

        String token = tokenProvider.generateToken(user.getEmail(), user.getRole().name(), user.getId());
        Organization org = user.getOrganization();

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .userId(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole().name())
                .organizationName(org != null ? org.getName() : null)
                .organizationId(org != null ? org.getId() : null)
                .emailVerified(user.isEmailVerified())
                .message("Login successful")
                .build();
    }

    private User.Role parseRole(String role) {
        try {
            if (role == null) return User.Role.IMPORTER;
            return User.Role.valueOf(role.toUpperCase());
        } catch (IllegalArgumentException e) {
            return User.Role.IMPORTER;
        }
    }

    private Organization.OrganizationType parseOrgType(String type) {
        try {
            if (type == null) return Organization.OrganizationType.OTHER;
            return Organization.OrganizationType.valueOf(type.toUpperCase().replace(" ", "_"));
        } catch (IllegalArgumentException e) {
            return Organization.OrganizationType.OTHER;
        }
    }
}
