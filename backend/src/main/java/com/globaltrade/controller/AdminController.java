package com.globaltrade.controller;

import com.globaltrade.model.*;
import com.globaltrade.repository.*;
import com.globaltrade.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/admin")
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final ComplaintService complaintService;
    private final AuditLogRepository auditLogRepository;
    private final AuditService auditService;

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        List<User> users = userRepository.findAll();
        return ResponseEntity.ok(users.stream().map(u -> Map.of(
                "id", u.getId(),
                "fullName", u.getFullName(),
                "email", u.getEmail(),
                "role", u.getRole().name(),
                "status", u.getStatus().name(),
                "country", u.getCountry() != null ? u.getCountry() : "",
                "organizationName", u.getOrganization() != null ? u.getOrganization().getName() : "",
                "emailVerified", u.isEmailVerified(),
                "lastLogin", u.getLastLogin() != null ? u.getLastLogin().toString() : "",
                "createdAt", u.getCreatedAt()
        )).collect(Collectors.toList()));
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<?> updateUserStatus(@PathVariable Long id,
                                               @RequestBody Map<String, String> request,
                                               @AuthenticationPrincipal User admin) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        User.AccountStatus status = User.AccountStatus.valueOf(request.get("status").toUpperCase());
        user.setStatus(status);
        userRepository.save(user);
        auditService.log(admin, null, "USER_STATUS_CHANGED",
                "User " + user.getEmail() + " status changed to " + status);
        return ResponseEntity.ok(Map.of("message", "User status updated"));
    }

    @PatchMapping("/users/{id}/role")
    public ResponseEntity<?> updateUserRole(@PathVariable Long id,
                                             @RequestBody Map<String, String> request,
                                             @AuthenticationPrincipal User admin) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        User.Role role = User.Role.valueOf(request.get("role").toUpperCase());
        user.setRole(role);
        userRepository.save(user);
        auditService.log(admin, null, "USER_ROLE_CHANGED",
                "User " + user.getEmail() + " role changed to " + role);
        return ResponseEntity.ok(Map.of("message", "User role updated"));
    }

    @GetMapping("/organizations")
    public ResponseEntity<?> getAllOrganizations() {
        return ResponseEntity.ok(organizationRepository.findAll().stream().map(o -> Map.of(
                "id", o.getId(),
                "name", o.getName(),
                "type", o.getType() != null ? o.getType().name() : "OTHER",
                "country", o.getCountry() != null ? o.getCountry() : "",
                "verificationStatus", o.getVerificationStatus().name(),
                "reputationScore", o.getReputationScore() != null ? o.getReputationScore() : 75.0,
                "totalComplaints", o.getTotalComplaints() != null ? o.getTotalComplaints() : 0,
                "createdAt", o.getCreatedAt()
        )).collect(Collectors.toList()));
    }

    @PatchMapping("/organizations/{id}/verify")
    public ResponseEntity<?> verifyOrganization(@PathVariable Long id,
                                                  @RequestBody Map<String, String> request,
                                                  @AuthenticationPrincipal User admin) {
        Organization org = organizationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Organization not found"));
        org.setVerificationStatus(Organization.VerificationStatus.valueOf(
                request.get("status").toUpperCase()));
        organizationRepository.save(org);
        auditService.log(admin, null, "ORG_VERIFIED", "Organization " + org.getName() + " verified");
        return ResponseEntity.ok(Map.of("message", "Organization verification updated"));
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<?> getAuditLogs() {
        return ResponseEntity.ok(auditLogRepository.findTop50ByOrderByCreatedAtDesc().stream()
                .map(l -> Map.of(
                        "id", l.getId(),
                        "action", l.getAction(),
                        "details", l.getDetails() != null ? l.getDetails() : "",
                        "userName", l.getUser() != null ? l.getUser().getFullName() : "System",
                        "caseNumber", l.getComplaint() != null ? l.getComplaint().getCaseNumber() : "",
                        "timestamp", l.getCreatedAt()
                )).collect(Collectors.toList()));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getAdminDashboard() {
        Map<String, Object> stats = complaintService.getDashboardStats();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalOrganizations", organizationRepository.count());
        stats.put("pendingVerifications",
                organizationRepository.findByVerificationStatus(Organization.VerificationStatus.PENDING).size());
        return ResponseEntity.ok(stats);
    }
}
