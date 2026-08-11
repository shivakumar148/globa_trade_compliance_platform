package com.globaltrade.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "negotiations")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Negotiation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "complaint_id", nullable = false)
    private Complaint complaint;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "proposed_by_id", nullable = false)
    private User proposedBy;

    private BigDecimal amount;
    private String currency;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String resolutionType;
    private LocalDate validUntil;
    private LocalDate proposedDeliveryDate;
    private Integer replacementQuantity;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private NegotiationStatus status = NegotiationStatus.PENDING;

    @Column(columnDefinition = "TEXT")
    private String responseNote;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "responded_by_id")
    private User respondedBy;

    private LocalDateTime respondedAt;

    @CreationTimestamp
    private LocalDateTime createdAt;

    public enum NegotiationStatus {
        PENDING, ACCEPTED, REJECTED, COUNTERED, EXPIRED, WITHDRAWN
    }
}
