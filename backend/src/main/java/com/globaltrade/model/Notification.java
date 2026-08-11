package com.globaltrade.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "complaint_id")
    private Complaint complaint;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String message;

    @Enumerated(EnumType.STRING)
    private NotificationType type;

    private boolean isRead;
    private String actionUrl;

    @CreationTimestamp
    private LocalDateTime createdAt;

    private LocalDateTime readAt;

    public enum NotificationType {
        NEW_COMPLAINT, COMPLAINT_RESPONSE, NEW_MESSAGE, EVIDENCE_REQUESTED,
        EVIDENCE_UPLOADED, SLA_WARNING, SLA_BREACH, RESOLUTION_PROPOSAL,
        RESOLUTION_ACCEPTED, RESOLUTION_REJECTED, ESCALATION,
        ACCOUNT_VERIFICATION, SECURITY_ALERT, SYSTEM
    }
}
