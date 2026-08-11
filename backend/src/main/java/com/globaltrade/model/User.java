package com.globaltrade.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.Set;

@Entity
@Table(name = "users")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fullName;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    private String phone;
    private String country;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private AccountStatus status = AccountStatus.PENDING_VERIFICATION;

    private String emailVerificationToken;
    private boolean emailVerified;
    private String otpCode;
    private LocalDateTime otpExpiry;
    private boolean twoFactorEnabled;
    private String twoFactorSecret;
    private int failedLoginAttempts;
    private LocalDateTime lockedUntil;
    private String passwordResetToken;
    private LocalDateTime passwordResetExpiry;
    private String profilePicture;
    private LocalDateTime lastLogin;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organization_id")
    private Organization organization;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public enum Role {
        IMPORTER, EXPORTER, LOGISTICS_PROVIDER, MEDIATOR, ADMIN, SUPER_ADMIN
    }

    public enum AccountStatus {
        PENDING_VERIFICATION, ACTIVE, SUSPENDED, DEACTIVATED
    }
}
