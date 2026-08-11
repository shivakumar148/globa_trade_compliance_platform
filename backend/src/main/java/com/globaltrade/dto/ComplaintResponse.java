package com.globaltrade.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class ComplaintResponse {
    private Long id;
    private String caseNumber;
    private String title;
    private String description;
    private String category;
    private String subcategory;
    private String severity;
    private String status;
    private String priority;

    // Parties
    private String complainantName;
    private String complainantEmail;
    private String complainantOrg;
    private String respondentName;
    private String respondentEmail;
    private String respondentOrg;
    private String assignedOfficerName;

    // Trade
    private String countryOfOrigin;
    private String destinationCountry;
    private String currency;
    private BigDecimal transactionValue;
    private BigDecimal disputedValue;
    private String invoiceNumber;
    private String contractNumber;
    private String trackingNumber;

    // Dates
    private LocalDate incidentDate;
    private LocalDateTime slaDeadline;
    private LocalDateTime createdAt;
    private LocalDateTime resolvedAt;

    // AI
    private String aiClassification;
    private Double aiConfidence;
    private String aiSummary;
    private Integer riskScore;
    private String riskLevel;

    // Flags
    private boolean isDuplicate;
    private boolean isFraudSuspected;
    private boolean isEscalated;
    private int escalationCount;

    private String requestedResolution;
    private long documentCount;
    private long messageCount;
}
