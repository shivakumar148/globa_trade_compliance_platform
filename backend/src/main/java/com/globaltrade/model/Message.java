package com.globaltrade.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "messages")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Message {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "complaint_id", nullable = false)
    private Complaint complaint;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sender_id", nullable = false)
    private User sender;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String content;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private MessageType type = MessageType.TEXT;

    private String attachmentPath;
    private String attachmentName;
    private boolean isRead;
    private boolean isSystemMessage;

    @Enumerated(EnumType.STRING)
    private Visibility visibility;

    @CreationTimestamp
    private LocalDateTime sentAt;

    private LocalDateTime readAt;

    public enum MessageType {
        TEXT, ATTACHMENT, SYSTEM_NOTIFICATION, RESOLUTION_PROPOSAL, INTERNAL_NOTE
    }

    public enum Visibility {
        ALL_PARTIES, COMPLAINANT_ONLY, RESPONDENT_ONLY, MEDIATOR_ONLY, INTERNAL
    }
}
