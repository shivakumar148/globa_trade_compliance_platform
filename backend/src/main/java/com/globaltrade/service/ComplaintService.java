package com.globaltrade.service;

import com.globaltrade.dto.ComplaintResponse;
import com.globaltrade.model.*;
import com.globaltrade.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final ComplaintStatusHistoryRepository statusHistoryRepository;
    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final NotificationService notificationService;
    private final AuditService auditService;

    private static final Map<Complaint.Severity, Integer> SLA_DAYS = Map.of(
            Complaint.Severity.LOW, 15,
            Complaint.Severity.MEDIUM, 10,
            Complaint.Severity.HIGH, 5,
            Complaint.Severity.CRITICAL, 2
    );

    @Transactional
    public Complaint createComplaint(Map<String, Object> data, User complainant) {
        String year = String.valueOf(java.time.Year.now().getValue());
        String country = complainant.getCountry() != null ?
                complainant.getCountry().substring(0, Math.min(2, complainant.getCountry().length())).toUpperCase() : "XX";
        long count = complaintRepository.count() + 1;
        String caseNumber = String.format("GTR-%s-%s-%06d", year, country, count);

        Complaint.Severity severity = parseSeverity(data.getOrDefault("severity", "MEDIUM").toString());

        Complaint complaint = Complaint.builder()
                .caseNumber(caseNumber)
                .title(getString(data, "title"))
                .description(getString(data, "description"))
                .category(parseCategory(getString(data, "category")))
                .subcategory(getString(data, "subcategory"))
                .severity(severity)
                .priority(Complaint.Priority.valueOf(severity.name()))
                .complainant(complainant)
                .complainantOrg(complainant.getOrganization())
                .countryOfOrigin(getString(data, "countryOfOrigin"))
                .destinationCountry(getString(data, "destinationCountry"))
                .currency(getString(data, "currency"))
                .invoiceNumber(getString(data, "invoiceNumber"))
                .contractNumber(getString(data, "contractNumber"))
                .trackingNumber(getString(data, "trackingNumber"))
                .shipmentNumber(getString(data, "shipmentNumber"))
                .shippingCompany(getString(data, "shippingCompany"))
                .productName(getString(data, "productName"))
                .requestedResolution(getString(data, "requestedResolution"))
                .slaDeadline(LocalDateTime.now().plusDays(SLA_DAYS.getOrDefault(severity, 10)))
                .riskScore(calculateRiskScore(data, complainant))
                .build();

        if (data.get("transactionValue") != null) {
            complaint.setTransactionValue(new java.math.BigDecimal(data.get("transactionValue").toString()));
        }
        if (data.get("disputedValue") != null) {
            complaint.setDisputedValue(new java.math.BigDecimal(data.get("disputedValue").toString()));
        }

        // Set risk level
        int risk = complaint.getRiskScore() != null ? complaint.getRiskScore() : 0;
        complaint.setRiskLevel(risk >= 70 ? "HIGH" : risk >= 40 ? "MEDIUM" : "LOW");

        // AI Classification (rule-based)
        complaint.setAiClassification(classifyComplaint(complaint));
        complaint.setAiConfidence(0.87);
        complaint.setAiSummary(generateSummary(complaint));

        complaint = complaintRepository.save(complaint);

        // Record initial status
        saveStatusHistory(complaint, null, Complaint.ComplaintStatus.SUBMITTED, "Complaint submitted", complainant, false);

        // Notify mediators
        auditService.log(complainant, complaint, "COMPLAINT_CREATED", "Complaint " + caseNumber + " created");

        return complaint;
    }

    @Transactional
    public Complaint updateStatus(Long complaintId, Complaint.ComplaintStatus newStatus,
                                   String notes, User changedBy) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        Complaint.ComplaintStatus oldStatus = complaint.getStatus();
        complaint.setStatus(newStatus);

        if (newStatus == Complaint.ComplaintStatus.RESOLVED) {
            complaint.setResolvedAt(LocalDateTime.now());
        } else if (newStatus == Complaint.ComplaintStatus.CLOSED) {
            complaint.setClosedAt(LocalDateTime.now());
        }

        complaint = complaintRepository.save(complaint);
        saveStatusHistory(complaint, oldStatus, newStatus, notes, changedBy, false);
        auditService.log(changedBy, complaint, "STATUS_UPDATED",
                "Status changed from " + oldStatus + " to " + newStatus);

        notificationService.notifyStatusChange(complaint, newStatus);
        return complaint;
    }

    public Page<ComplaintResponse> getComplaintsForUser(User user, String search,
                                                         String status, String severity,
                                                         String category, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Complaint.ComplaintStatus statusEnum = parseStatus(status);
        Complaint.Severity severityEnum = parseSeverityNullable(severity);
        Complaint.Category categoryEnum = parseCategoryNullable(category);

        Page<Complaint> complaints;
        if (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.SUPER_ADMIN) {
            complaints = complaintRepository.findWithFilters(statusEnum, severityEnum, categoryEnum, search, pageable);
        } else if (user.getRole() == User.Role.MEDIATOR) {
            complaints = complaintRepository.findByAssignedOfficer(user, pageable);
        } else if (user.getRole() == User.Role.EXPORTER || user.getRole() == User.Role.LOGISTICS_PROVIDER) {
            complaints = complaintRepository.findByRespondent(user, pageable);
        } else {
            complaints = complaintRepository.findByComplainant(user, pageable);
        }

        return complaints.map(this::toResponse);
    }

    public Optional<Complaint> findByCaseNumber(String caseNumber) {
        return complaintRepository.findByCaseNumber(caseNumber);
    }

    public Optional<Complaint> findById(Long id) {
        return complaintRepository.findById(id);
    }

    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        long total = complaintRepository.count();
        long open = complaintRepository.countByStatus(Complaint.ComplaintStatus.SUBMITTED) +
                    complaintRepository.countByStatus(Complaint.ComplaintStatus.UNDER_VERIFICATION) +
                    complaintRepository.countByStatus(Complaint.ComplaintStatus.VERIFIED);
        long investigation = complaintRepository.countByStatus(Complaint.ComplaintStatus.INVESTIGATION);
        long resolved = complaintRepository.countByStatus(Complaint.ComplaintStatus.RESOLVED);
        long escalated = complaintRepository.countByStatus(Complaint.ComplaintStatus.ESCALATED);
        long closed = complaintRepository.countByStatus(Complaint.ComplaintStatus.CLOSED);

        stats.put("totalComplaints", total);
        stats.put("openComplaints", open);
        stats.put("underInvestigation", investigation);
        stats.put("resolvedComplaints", resolved);
        stats.put("escalatedComplaints", escalated);
        stats.put("closedComplaints", closed);
        stats.put("resolutionRate", total > 0 ? Math.round((double)(resolved + closed) / total * 100) : 0);

        List<Object[]> byCategory = complaintRepository.countByCategory();
        List<Object[]> byCountry = complaintRepository.countByCountry();
        List<Object[]> byMonth = complaintRepository.countByMonth(java.time.Year.now().getValue());

        stats.put("byCategory", byCategory);
        stats.put("byCountry", byCountry);
        stats.put("byMonth", byMonth);

        return stats;
    }

    public ComplaintResponse toResponse(Complaint c) {
        return ComplaintResponse.builder()
                .id(c.getId())
                .caseNumber(c.getCaseNumber())
                .title(c.getTitle())
                .description(c.getDescription())
                .category(c.getCategory() != null ? c.getCategory().name() : null)
                .subcategory(c.getSubcategory())
                .severity(c.getSeverity() != null ? c.getSeverity().name() : null)
                .status(c.getStatus() != null ? c.getStatus().name() : null)
                .priority(c.getPriority() != null ? c.getPriority().name() : null)
                .complainantName(c.getComplainant() != null ? c.getComplainant().getFullName() : null)
                .complainantEmail(c.getComplainant() != null ? c.getComplainant().getEmail() : null)
                .complainantOrg(c.getComplainantOrg() != null ? c.getComplainantOrg().getName() : null)
                .respondentName(c.getRespondent() != null ? c.getRespondent().getFullName() : null)
                .respondentEmail(c.getRespondent() != null ? c.getRespondent().getEmail() : null)
                .respondentOrg(c.getRespondentOrg() != null ? c.getRespondentOrg().getName() : null)
                .assignedOfficerName(c.getAssignedOfficer() != null ? c.getAssignedOfficer().getFullName() : null)
                .countryOfOrigin(c.getCountryOfOrigin())
                .destinationCountry(c.getDestinationCountry())
                .currency(c.getCurrency())
                .transactionValue(c.getTransactionValue())
                .disputedValue(c.getDisputedValue())
                .invoiceNumber(c.getInvoiceNumber())
                .contractNumber(c.getContractNumber())
                .trackingNumber(c.getTrackingNumber())
                .incidentDate(c.getIncidentDate())
                .slaDeadline(c.getSlaDeadline())
                .createdAt(c.getCreatedAt())
                .resolvedAt(c.getResolvedAt())
                .aiClassification(c.getAiClassification())
                .aiConfidence(c.getAiConfidence())
                .aiSummary(c.getAiSummary())
                .riskScore(c.getRiskScore())
                .riskLevel(c.getRiskLevel())
                .isDuplicate(c.isDuplicate())
                .isFraudSuspected(c.isFraudSuspected())
                .isEscalated(c.isEscalated())
                .escalationCount(c.getEscalationCount())
                .requestedResolution(c.getRequestedResolution())
                .build();
    }

    private void saveStatusHistory(Complaint complaint, Complaint.ComplaintStatus from,
                                    Complaint.ComplaintStatus to, String notes,
                                    User changedBy, boolean systemGenerated) {
        ComplaintStatusHistory history = ComplaintStatusHistory.builder()
                .complaint(complaint)
                .fromStatus(from)
                .toStatus(to)
                .notes(notes)
                .changedBy(changedBy)
                .systemGenerated(systemGenerated)
                .build();
        statusHistoryRepository.save(history);
    }

    private int calculateRiskScore(Map<String, Object> data, User user) {
        int score = 20; // base
        String severity = data.getOrDefault("severity", "MEDIUM").toString();
        if ("CRITICAL".equals(severity)) score += 40;
        else if ("HIGH".equals(severity)) score += 25;
        else if ("MEDIUM".equals(severity)) score += 10;

        String category = data.getOrDefault("category", "").toString();
        if ("FRAUD".equals(category)) score += 30;
        else if ("PAYMENT_DISPUTE".equals(category)) score += 15;

        long userComplaintCount = complaintRepository.findByComplainant(user,
                PageRequest.of(0, 1)).getTotalElements();
        if (userComplaintCount > 5) score += 15;
        if (userComplaintCount > 10) score += 10;

        return Math.min(score, 100);
    }

    private String classifyComplaint(Complaint c) {
        if (c.getCategory() != null) return c.getCategory().name();
        String desc = c.getDescription() != null ? c.getDescription().toLowerCase() : "";
        if (desc.contains("payment") || desc.contains("invoice")) return "PAYMENT_DISPUTE";
        if (desc.contains("ship") || desc.contains("deliver") || desc.contains("logistics")) return "SHIPMENT_LOGISTICS";
        if (desc.contains("quality") || desc.contains("damage")) return "PRODUCT_QUALITY";
        if (desc.contains("fraud") || desc.contains("scam")) return "FRAUD";
        if (desc.contains("custom") || desc.contains("import")) return "CUSTOMS_ISSUE";
        return "OTHER";
    }

    private String generateSummary(Complaint c) {
        return String.format("%s has filed a %s complaint against %s regarding %s. " +
                "The disputed value is %s %s. Severity: %s.",
                c.getComplainantOrg() != null ? c.getComplainantOrg().getName() : "Complainant",
                c.getCategory() != null ? c.getCategory().name().toLowerCase().replace("_", " ") : "trade",
                c.getRespondentOrg() != null ? c.getRespondentOrg().getName() : "Respondent",
                c.getTitle(),
                c.getCurrency() != null ? c.getCurrency() : "USD",
                c.getDisputedValue() != null ? c.getDisputedValue().toPlainString() : "N/A",
                c.getSeverity() != null ? c.getSeverity().name() : "MEDIUM");
    }

    private String getString(Map<String, Object> data, String key) {
        Object val = data.get(key);
        return val != null ? val.toString() : null;
    }

    private Complaint.Severity parseSeverity(String s) {
        try { return Complaint.Severity.valueOf(s.toUpperCase()); }
        catch (Exception e) { return Complaint.Severity.MEDIUM; }
    }

    private Complaint.Severity parseSeverityNullable(String s) {
        if (s == null || s.isBlank()) return null;
        return parseSeverity(s);
    }

    private Complaint.Category parseCategory(String s) {
        try { return Complaint.Category.valueOf(s.toUpperCase()); }
        catch (Exception e) { return Complaint.Category.OTHER; }
    }

    private Complaint.Category parseCategoryNullable(String s) {
        if (s == null || s.isBlank()) return null;
        return parseCategory(s);
    }

    private Complaint.ComplaintStatus parseStatus(String s) {
        if (s == null || s.isBlank()) return null;
        try { return Complaint.ComplaintStatus.valueOf(s.toUpperCase()); }
        catch (Exception e) { return null; }
    }
}
