package com.globaltrade.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "documents")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Document {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "complaint_id", nullable = false)
    private Complaint complaint;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "uploaded_by_id")
    private User uploadedBy;

    @Column(nullable = false)
    private String originalFileName;

    @Column(nullable = false)
    private String storedFileName;

    @Column(nullable = false)
    private String filePath;

    private String fileType;
    private Long fileSize;

    @Enumerated(EnumType.STRING)
    private DocumentCategory category;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private VerificationStatus verificationStatus = VerificationStatus.PENDING;

    private String verificationNotes;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "verified_by_id")
    private User verifiedBy;

    private LocalDateTime verifiedAt;

    @Column(columnDefinition = "TEXT")
    private String aiExtractedData;

    private String description;

    @CreationTimestamp
    private LocalDateTime uploadedAt;

    public enum DocumentCategory {
        INVOICE, CONTRACT, PURCHASE_ORDER, BILL_OF_LADING, PACKING_LIST,
        CUSTOMS_DOCUMENT, DELIVERY_RECEIPT, PAYMENT_PROOF, PRODUCT_PHOTO,
        VIDEO, EMAIL_SCREENSHOT, CERTIFICATE, BANK_STATEMENT, OTHER
    }

    public enum VerificationStatus {
        PENDING, UNDER_REVIEW, VERIFIED, REJECTED
    }
}
