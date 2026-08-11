package com.globaltrade.config;

import com.globaltrade.model.*;
import com.globaltrade.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final ComplaintRepository complaintRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already seeded. Skipping.");
            return;
        }

        log.info("Seeding demo data...");

        // ===== ORGANIZATIONS =====
        Organization globaltech = createOrg("GlobalTech Exports", Organization.OrganizationType.EXPORTER,
                "India", "GT-2019-IND-001", "Technology export company", 91.0, 12, 10);
        Organization eurotrade = createOrg("EuroTrade GmbH", Organization.OrganizationType.IMPORTER,
                "Germany", "EU-2015-DEU-002", "European import specialist", 88.0, 8, 7);
        Organization pacific = createOrg("Pacific Imports Ltd", Organization.OrganizationType.IMPORTER,
                "Singapore", "SG-2017-SGP-003", "Asia-Pacific trading company", 85.0, 15, 11);
        Organization arabian = createOrg("Arabian Logistics LLC", Organization.OrganizationType.LOGISTICS_PROVIDER,
                "UAE", "AE-2016-UAE-004", "Middle East logistics provider", 79.0, 20, 14);
        Organization northstar = createOrg("NorthStar Trading Inc", Organization.OrganizationType.EXPORTER,
                "USA", "NS-2018-USA-005", "American trade solutions", 93.0, 6, 6);
        Organization indoasia = createOrg("IndoAsia Commodities", Organization.OrganizationType.MANUFACTURER,
                "India", "IA-2020-IND-006", "Agricultural commodities", 82.0, 9, 7);
        Organization chinafast = createOrg("ChinaFast Manufacturing", Organization.OrganizationType.MANUFACTURER,
                "China", "CF-2014-CHN-007", "Electronics manufacturer", 71.0, 25, 15);
        Organization britfreight = createOrg("BritFreight Services", Organization.OrganizationType.FREIGHT_FORWARDER,
                "UK", "BF-2013-GBR-008", "UK freight forwarding", 86.0, 11, 9);
        Organization jpexports = createOrg("Japan Prime Exports", Organization.OrganizationType.EXPORTER,
                "Japan", "JP-2016-JPN-009", "Japanese precision exports", 94.0, 4, 4);
        Organization abcimports = createOrg("ABC Imports Pvt Ltd", Organization.OrganizationType.IMPORTER,
                "India", "AB-2021-IND-010", "Indian import company", 77.0, 7, 4);

        // ===== USERS =====
        // Admin
        User admin = createUser("System Admin", "admin@globaltrade.com", "Admin@123",
                "India", User.Role.ADMIN, null);
        User superAdmin = createUser("Super Administrator", "superadmin@globaltrade.com", "SuperAdmin@123",
                "India", User.Role.SUPER_ADMIN, null);

        // Mediators
        User mediator1 = createUser("Rajesh Kumar", "mediator@globaltrade.com", "Mediator@123",
                "India", User.Role.MEDIATOR, null);
        User mediator2 = createUser("Sarah Johnson", "sarah.j@globaltrade.com", "Sarah@123",
                "USA", User.Role.MEDIATOR, null);

        // Importers
        User importer1 = createUser("Amit Sharma", "amit@abcimports.com", "User@123",
                "India", User.Role.IMPORTER, abcimports);
        User importer2 = createUser("Hans Mueller", "hans@eurotrade.de", "User@123",
                "Germany", User.Role.IMPORTER, eurotrade);
        User importer3 = createUser("Lee Chen", "lee@pacificimports.com", "User@123",
                "Singapore", User.Role.IMPORTER, pacific);

        // Exporters
        User exporter1 = createUser("Priya Patel", "priya@globaltech.com", "User@123",
                "India", User.Role.EXPORTER, globaltech);
        User exporter2 = createUser("John Smith", "john@northstar.com", "User@123",
                "USA", User.Role.EXPORTER, northstar);
        User exporter3 = createUser("Tanaka Hiroshi", "tanaka@jpexports.jp", "User@123",
                "Japan", User.Role.EXPORTER, jpexports);

        // Logistics
        User logistics1 = createUser("Mohammed Al-Rashid", "rashid@arabianlogistics.ae", "User@123",
                "UAE", User.Role.LOGISTICS_PROVIDER, arabian);

        // ===== COMPLAINTS =====
        createComplaint("GTR-2026-IN-000124",
                "Quantity Mismatch — 8,500 units received instead of 10,000",
                "ABC Imports Pvt Ltd placed an order for 10,000 units of electronic components as per contract GTR-IND-2026-001. Upon receiving the shipment, only 8,500 units were found in the delivery. The packing list shows 10,000 units. The invoice is for full amount.",
                Complaint.Category.PRODUCT_QUALITY, Complaint.Severity.HIGH, Complaint.ComplaintStatus.INVESTIGATION,
                importer1, exporter1, abcimports, globaltech, mediator1,
                "India", "India", "USD", new BigDecimal("25000"), new BigDecimal("18500"),
                "INV-2026-001", "GTR-IND-2026-001", "SHP-2026-001",
                LocalDate.of(2026, 7, 15), 85, "HIGH");

        createComplaint("GTR-2026-DE-000125",
                "Non-Payment of Invoice — EUR 45,000 overdue 60 days",
                "EuroTrade GmbH has not paid for the shipment of industrial machinery delivered on May 15, 2026. The invoice was for EUR 45,000 with 30-day payment terms. Multiple reminders have been sent but no response received.",
                Complaint.Category.PAYMENT_DISPUTE, Complaint.Severity.CRITICAL, Complaint.ComplaintStatus.NEGOTIATION,
                exporter2, importer2, northstar, eurotrade, mediator2,
                "USA", "Germany", "EUR", new BigDecimal("45000"), new BigDecimal("45000"),
                "INV-2026-US-001", "NS-EU-2026-044", "SHP-US-2026-044",
                LocalDate.of(2026, 5, 15), 92, "HIGH");

        createComplaint("GTR-2026-SG-000126",
                "Damaged Goods — Electronics damaged in transit",
                "Pacific Imports Ltd received a shipment of consumer electronics from China. Approximately 30% of the goods (300 units out of 1000) arrived with visible damage. Suspected inadequate packaging by the shipper.",
                Complaint.Category.SHIPMENT_LOGISTICS, Complaint.Severity.HIGH, Complaint.ComplaintStatus.RESPONDENT_NOTIFIED,
                importer3, logistics1, pacific, arabian, mediator1,
                "China", "Singapore", "USD", new BigDecimal("35000"), new BigDecimal("10500"),
                "INV-SG-2026-033", "PCF-SG-2026-033", "AR-SG-2026-033",
                LocalDate.of(2026, 8, 1), 67, "MEDIUM");

        createComplaint("GTR-2026-IN-000127",
                "Fraud Alert — Fake export documents submitted",
                "Suspected fraudulent documents detected. The bill of lading submitted by the respondent does not match records from the shipping company. Certificate of origin appears forged. Requesting immediate investigation.",
                Complaint.Category.FRAUD, Complaint.Severity.CRITICAL, Complaint.ComplaintStatus.ESCALATED,
                importer1, exporter3, abcimports, jpexports, mediator2,
                "Japan", "India", "USD", new BigDecimal("75000"), new BigDecimal("75000"),
                "INV-JP-2026-001", "JP-IN-2026-001", "JP-2026-FRD-001",
                LocalDate.of(2026, 7, 28), 95, "HIGH");

        createComplaint("GTR-2026-UK-000128",
                "Shipment Delay — 45 days beyond agreed delivery date",
                "The shipment was supposed to be delivered by June 30, 2026. As of today, the goods have not been delivered and no satisfactory update has been provided by the freight forwarder. Significant financial losses incurred.",
                Complaint.Category.SHIPMENT_LOGISTICS, Complaint.Severity.MEDIUM, Complaint.ComplaintStatus.VERIFIED,
                importer2, logistics1, eurotrade, arabian, mediator1,
                "Germany", "UAE", "GBP", new BigDecimal("18000"), new BigDecimal("3600"),
                "INV-DE-2026-077", "BF-DE-2026-077", "AR-DE-2026-077",
                LocalDate.of(2026, 6, 30), 55, "MEDIUM");

        createComplaint("GTR-2026-US-000129",
                "Contract Violation — Product specifications not met",
                "The delivered goods do not match the contracted specifications. Contract required Grade A stainless steel (304), but testing shows Grade 201 was delivered. Requesting full replacement or refund.",
                Complaint.Category.CONTRACT_VIOLATION, Complaint.Severity.HIGH, Complaint.ComplaintStatus.SUBMITTED,
                importer3, exporter1, pacific, globaltech, null,
                "India", "Singapore", "USD", new BigDecimal("22000"), new BigDecimal("22000"),
                "INV-GT-2026-099", "GT-SG-2026-099", null,
                LocalDate.of(2026, 8, 5), 70, "HIGH");

        createComplaint("GTR-2026-IN-000130",
                "Documentation Error — Wrong HS codes on customs declaration",
                "The export documents submitted contain incorrect HS codes which caused customs delays and additional duties charged. The correct HS code should be 8471.30 but 8471.50 was used.",
                Complaint.Category.DOCUMENTATION_ERROR, Complaint.Severity.LOW, Complaint.ComplaintStatus.RESOLVED,
                importer1, exporter2, abcimports, northstar, mediator1,
                "USA", "India", "USD", new BigDecimal("8500"), new BigDecimal("1200"),
                "INV-NS-2026-012", "NS-IN-2026-012", "SHP-NS-2026-012",
                LocalDate.of(2026, 6, 10), 30, "LOW");

        log.info("Demo data seeding complete! {} complaints created.", complaintRepository.count());
        log.info("Login credentials:");
        log.info("  Admin: admin@globaltrade.com / Admin@123");
        log.info("  Importer: amit@abcimports.com / User@123");
        log.info("  Exporter: priya@globaltech.com / User@123");
        log.info("  Mediator: mediator@globaltrade.com / Mediator@123");
    }

    private Organization createOrg(String name, Organization.OrganizationType type, String country,
                                    String regNumber, String description, double reputation,
                                    int total, int resolved) {
        Organization org = Organization.builder()
                .name(name).type(type).country(country).registrationNumber(regNumber)
                .description(description).reputationScore(reputation)
                .totalComplaints(total).resolvedComplaints(resolved)
                .verificationStatus(Organization.VerificationStatus.VERIFIED)
                .build();
        return organizationRepository.save(org);
    }

    private User createUser(String fullName, String email, String password, String country,
                             User.Role role, Organization org) {
        User user = User.builder()
                .fullName(fullName).email(email)
                .password(passwordEncoder.encode(password))
                .country(country).role(role)
                .status(User.AccountStatus.ACTIVE)
                .emailVerified(true)
                .organization(org)
                .build();
        return userRepository.save(user);
    }

    private void createComplaint(String caseNumber, String title, String description,
                                  Complaint.Category category, Complaint.Severity severity,
                                  Complaint.ComplaintStatus status,
                                  User complainant, User respondent,
                                  Organization complainantOrg, Organization respondentOrg,
                                  User officer,
                                  String originCountry, String destCountry, String currency,
                                  BigDecimal transValue, BigDecimal dispValue,
                                  String invoice, String contract, String shipment,
                                  LocalDate incidentDate, int riskScore, String riskLevel) {
        Complaint complaint = Complaint.builder()
                .caseNumber(caseNumber).title(title).description(description)
                .category(category).severity(severity).status(status)
                .priority(Complaint.Priority.valueOf(severity.name()))
                .complainant(complainant).respondent(respondent)
                .complainantOrg(complainantOrg).respondentOrg(respondentOrg)
                .assignedOfficer(officer)
                .countryOfOrigin(originCountry).destinationCountry(destCountry)
                .currency(currency).transactionValue(transValue).disputedValue(dispValue)
                .invoiceNumber(invoice).contractNumber(contract).shipmentNumber(shipment)
                .incidentDate(incidentDate)
                .slaDeadline(LocalDateTime.now().plusDays(7))
                .riskScore(riskScore).riskLevel(riskLevel)
                .aiClassification(category.name())
                .aiConfidence(0.89)
                .aiSummary("AI-generated summary for " + title)
                .requestedResolution("REFUND")
                .build();
        complaintRepository.save(complaint);
    }
}
