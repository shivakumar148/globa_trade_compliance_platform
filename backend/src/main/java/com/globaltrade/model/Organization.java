package com.globaltrade.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "organizations")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Organization {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    private OrganizationType type;

    private String registrationNumber;
    private String taxNumber;
    private String address;
    private String city;
    private String country;
    private String website;
    private String industry;
    private String phone;
    private String email;
    private String description;
    private String logo;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private VerificationStatus verificationStatus = VerificationStatus.PENDING;

    private Double reputationScore;
    private Integer totalComplaints;
    private Integer resolvedComplaints;
    private Integer responseRate;
    private Double avgResponseTimeHours;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public enum OrganizationType {
        IMPORTER, EXPORTER, MANUFACTURER, LOGISTICS_PROVIDER, FREIGHT_FORWARDER,
        CUSTOMS_BROKER, DISTRIBUTOR, RETAILER, FINANCIAL_INSTITUTION,
        INSURANCE_PROVIDER, GOVERNMENT_REGULATORY, OTHER
    }

    public enum VerificationStatus {
        PENDING, UNDER_REVIEW, VERIFIED, REJECTED
    }
}
