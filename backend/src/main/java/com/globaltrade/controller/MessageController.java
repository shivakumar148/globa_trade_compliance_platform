package com.globaltrade.controller;

import com.globaltrade.model.*;
import com.globaltrade.repository.MessageRepository;
import com.globaltrade.service.ComplaintService;
import com.globaltrade.service.AuditService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageRepository messageRepository;
    private final ComplaintService complaintService;
    private final AuditService auditService;

    @PostMapping("/{complaintId}")
    public ResponseEntity<?> sendMessage(@PathVariable Long complaintId,
                                          @RequestBody Map<String, String> request,
                                          @AuthenticationPrincipal User user) {
        Complaint complaint = complaintService.findById(complaintId)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        Message message = Message.builder()
                .complaint(complaint)
                .sender(user)
                .content(request.get("content"))
                .type(Message.MessageType.TEXT)
                .visibility(Message.Visibility.ALL_PARTIES)
                .isRead(false)
                .build();

        message = messageRepository.save(message);
        auditService.log(user, complaint, "MESSAGE_SENT", "Message sent on complaint " + complaint.getCaseNumber());

        return ResponseEntity.ok(formatMessage(message));
    }

    @GetMapping("/{complaintId}")
    public ResponseEntity<?> getMessages(@PathVariable Long complaintId,
                                          @AuthenticationPrincipal User user) {
        Complaint complaint = complaintService.findById(complaintId)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        List<Message> messages = messageRepository.findByComplaintOrderBySentAtAsc(complaint);
        return ResponseEntity.ok(messages.stream().map(this::formatMessage).collect(Collectors.toList()));
    }

    @GetMapping("/unread/count")
    public ResponseEntity<?> getUnreadCount(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(Map.of("count", messageRepository.countByUserAndIsReadFalse(user)));
    }

    private Map<String, Object> formatMessage(Message m) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", m.getId());
        map.put("content", m.getContent());
        map.put("senderName", m.getSender() != null ? m.getSender().getFullName() : "System");
        map.put("senderEmail", m.getSender() != null ? m.getSender().getEmail() : "");
        map.put("senderRole", m.getSender() != null ? m.getSender().getRole().name() : "");
        map.put("type", m.getType().name());
        map.put("isRead", m.isRead());
        map.put("isSystemMessage", m.isSystemMessage());
        map.put("sentAt", m.getSentAt());
        return map;
    }
}
