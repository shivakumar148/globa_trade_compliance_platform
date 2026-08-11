package com.globaltrade.controller;

import com.globaltrade.model.*;
import com.globaltrade.repository.*;
import com.globaltrade.service.GeminiAIService;
import com.globaltrade.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/ai")
@RequiredArgsConstructor
public class AIController {

    private final GeminiAIService geminiService;
    private final NotificationService notificationService;

    @PostMapping("/classify")
    public ResponseEntity<Map<String, Object>> classify(@RequestBody Map<String, String> request,
                                                         @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(geminiService.classifyComplaint(
                request.get("title"), request.get("description"), request.get("category")));
    }

    @PostMapping("/risk-analysis")
    public ResponseEntity<Map<String, Object>> riskAnalysis(@RequestBody Map<String, Object> request,
                                                              @AuthenticationPrincipal User user) {
        String orgName = (String) request.getOrDefault("organizationName", "Unknown");
        int prevComplaints = Integer.parseInt(request.getOrDefault("previousComplaints", 0).toString());
        int unresolvedCases = Integer.parseInt(request.getOrDefault("unresolvedCases", 0).toString());
        boolean docMismatch = Boolean.parseBoolean(request.getOrDefault("documentMismatch", false).toString());
        String corridors = (String) request.getOrDefault("tradeCorridors", "");

        return ResponseEntity.ok(geminiService.analyzeRisk(orgName, prevComplaints, unresolvedCases,
                docMismatch, corridors));
    }

    @PostMapping("/chat")
    public ResponseEntity<Map<String, Object>> chat(@RequestBody Map<String, String> request,
                                                     @AuthenticationPrincipal User user) {
        String message = request.get("message");
        String context = "User role: " + user.getRole().name() +
                ", Organization: " + (user.getOrganization() != null ?
                user.getOrganization().getName() : "None");

        String response = geminiService.chatWithAssistant(message, context);
        return ResponseEntity.ok(Map.of(
                "response", response,
                "aiGenerated", true,
                "timestamp", java.time.LocalDateTime.now().toString()
        ));
    }

    @GetMapping("/notifications")
    public ResponseEntity<?> getNotifications(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(Map.of(
                "notifications", notificationService.getUserNotifications(user),
                "unreadCount", notificationService.getUnreadCount(user)
        ));
    }

    @PostMapping("/notifications/mark-read")
    public ResponseEntity<?> markNotificationsRead(@AuthenticationPrincipal User user) {
        notificationService.markAllRead(user);
        return ResponseEntity.ok(Map.of("message", "All notifications marked as read"));
    }
}
