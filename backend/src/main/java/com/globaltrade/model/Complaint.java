package com.globaltrade.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "complaints")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Complaint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String caseNumber; // GTR-2026-IN-000124

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    private Category category;

    private String subcategory;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Severity severity = Severity.MEDIUM;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private ComplaintStatus status = ComplaintStatus.SUBMITTED;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Priority priority = Priority.MEDIUM;

    // Parties
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "complainant_id")
    private User complainant;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "respondent_id")
    private User respondent;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "complainant_org_id")
    private Organization complainantOrg;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "respondent_org_id")
    private Organization respondentOrg;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_officer_id")
    private User assignedOfficer;

    // Trade Details
    private String tradeType;
    private String productName;
    private String productCategory;
    private Double quantity;
    private String contractNumber;
    private String purchaseOrderNumber;
    private String invoiceNumber;
    private String shipmentNumber;
    private String trackingNumber;
    private String shippingCompany;
    private String portOfOrigin;
    private String destinationPort;
    private String countryOfOrigin;
    private String destinationCountry;
    private String currency;
    private BigDecimal transactionValue;
    private BigDecimal disputedValue;

    // Dates
    private LocalDate incidentDate;
    private LocalDate expectedResolutionDate;
    private LocalDateTime slaDeadline;
    private LocalDateTime resolvedAt;
    private LocalDateTime closedAt;

    // Resolution
    private String requestedResolution;
    @Column(columnDefinition = "TEXT")
    private String resolutionNotes;

    // AI Fields
    private String aiClassification;
    private Double aiConfidence;
    private String aiSummary;
    private Integer riskScore;
    private String riskLevel;

    // Flags
    private boolean isDuplicate;
    private Long duplicateOfId;
    private boolean isFraudSuspected;
    private boolean isEscalated;
    private int escalationCount;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public enum Category {
        PAYMENT_DISPUTE, PRODUCT_QUALITY, SHIPMENT_LOGISTICS, CONTRACT_VIOLATION,
        DOCUMENTATION_ERROR, CUSTOMS_ISSUE, FRAUD, INTELLECTUAL_PROPERTY,
        REGULATORY_COMPLIANCE, INSURANCE_CLAIM, OTHER
    }

    public enum Severity {
        LOW, MEDIUM, HIGH, CRITICAL
    }

    public enum Priority {
        LOW, MEDIUM, HIGH, CRITICAL
    }

    public enum ComplaintStatus {
        SUBMITTED, UNDER_VERIFICATION, VERIFIED, RESPONDENT_NOTIFIED,
        RESPONSE_RECEIVED, INVESTIGATION, NEGOTIATION, RESOLUTION_PROPOSED,
        ACCEPTED, REJECTED, ESCALATED, RESOLVED, CLOSED
    }
}
