package com.globaltrade.controller;

import com.globaltrade.dto.ComplaintResponse;
import com.globaltrade.model.*;
import com.globaltrade.repository.ComplaintStatusHistoryRepository;
import com.globaltrade.repository.DocumentRepository;
import com.globaltrade.repository.MessageRepository;
import com.globaltrade.service.ComplaintService;
import com.globaltrade.service.GeminiAIService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/complaints")
@RequiredArgsConstructor
public class ComplaintController {

    private final ComplaintService complaintService;
    private final GeminiAIService aiService;
    private final ComplaintStatusHistoryRepository statusHistoryRepo;
    private final DocumentRepository documentRepository;
    private final MessageRepository messageRepository;

    @PostMapping
    public ResponseEntity<?> createComplaint(@RequestBody Map<String, Object> data,
                                              @AuthenticationPrincipal User user) {
        Complaint complaint = complaintService.createComplaint(data, user);
        return ResponseEntity.ok(complaintService.toResponse(complaint));
    }

    @GetMapping
    public ResponseEntity<Page<ComplaintResponse>> getComplaints(
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "") String status,
            @RequestParam(defaultValue = "") String severity,
            @RequestParam(defaultValue = "") String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(
                complaintService.getComplaintsForUser(user, search, status, severity, category, page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getComplaint(@PathVariable Long id, @AuthenticationPrincipal User user) {
        return complaintService.findById(id)
                .map(c -> ResponseEntity.ok(complaintService.toResponse(c)))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/track/{caseNumber}")
    public ResponseEntity<?> trackComplaint(@PathVariable String caseNumber) {
        return complaintService.findByCaseNumber(caseNumber)
                .map(c -> ResponseEntity.ok(Map.of(
                        "caseNumber", c.getCaseNumber(),
                        "status", c.getStatus().name(),
                        "title", c.getTitle(),
                        "category", c.getCategory() != null ? c.getCategory().name() : "",
                        "severity", c.getSeverity() != null ? c.getSeverity().name() : "",
                        "createdAt", c.getCreatedAt(),
                        "updatedAt", c.getUpdatedAt(),
                        "slaDeadline", c.getSlaDeadline()
                )))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/timeline")
    public ResponseEntity<?> getTimeline(@PathVariable Long id, @AuthenticationPrincipal User user) {
        return complaintService.findById(id)
                .map(c -> {
                    List<ComplaintStatusHistory> history = statusHistoryRepo
                            .findByComplaintOrderByCreatedAtAsc(c);
                    return ResponseEntity.ok(history.stream().map(h -> Map.of(
                            "id", h.getId(),
                            "fromStatus", h.getFromStatus() != null ? h.getFromStatus().name() : "NEW",
                            "toStatus", h.getToStatus() != null ? h.getToStatus().name() : "",
                            "notes", h.getNotes() != null ? h.getNotes() : "",
                            "changedBy", h.getChangedBy() != null ? h.getChangedBy().getFullName() : "System",
                            "timestamp", h.getCreatedAt(),
                            "systemGenerated", h.isSystemGenerated()
                    )).collect(Collectors.toList()));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id,
                                           @RequestBody Map<String, String> request,
                                           @AuthenticationPrincipal User user) {
        try {
            Complaint.ComplaintStatus newStatus = Complaint.ComplaintStatus.valueOf(request.get("status"));
            Complaint updated = complaintService.updateStatus(id, newStatus, request.get("notes"), user);
            return ResponseEntity.ok(complaintService.toResponse(updated));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(complaintService.getDashboardStats());
    }

    @PostMapping("/ai/classify")
    public ResponseEntity<Map<String, Object>> classifyWithAI(@RequestBody Map<String, String> request,
                                                                @AuthenticationPrincipal User user) {
        Map<String, Object> result = aiService.classifyComplaint(
                request.get("title"), request.get("description"), request.get("category"));
        return ResponseEntity.ok(result);
    }
}
