package com.globaltrade.controller;

import com.globaltrade.model.*;
import com.globaltrade.repository.DocumentRepository;
import com.globaltrade.service.AuditService;
import com.globaltrade.service.ComplaintService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentRepository documentRepository;
    private final ComplaintService complaintService;
    private final AuditService auditService;

    @Value("${app.upload.dir}")
    private String uploadDir;

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "application/pdf", "image/jpeg", "image/png", "image/gif",
            "video/mp4", "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/vnd.ms-excel",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "text/plain"
    );

    @PostMapping("/upload/{complaintId}")
    public ResponseEntity<?> uploadDocument(@PathVariable Long complaintId,
                                             @RequestParam("file") MultipartFile file,
                                             @RequestParam(defaultValue = "OTHER") String category,
                                             @RequestParam(defaultValue = "") String description,
                                             @AuthenticationPrincipal User user) throws IOException {

        // Validate file type
        String contentType = file.getContentType();
        if (!ALLOWED_TYPES.contains(contentType)) {
            return ResponseEntity.badRequest().body(Map.of("error", "File type not supported"));
        }

        if (file.getSize() > 50 * 1024 * 1024) {
            return ResponseEntity.badRequest().body(Map.of("error", "File size exceeds 50MB limit"));
        }

        Complaint complaint = complaintService.findById(complaintId)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        // Create directory
        String dirPath = uploadDir + "/" + complaintId;
        Files.createDirectories(Paths.get(dirPath));

        // Store file
        String storedName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        String filePath = dirPath + "/" + storedName;
        Files.copy(file.getInputStream(), Paths.get(filePath), StandardCopyOption.REPLACE_EXISTING);

        Document doc = Document.builder()
                .complaint(complaint)
                .uploadedBy(user)
                .originalFileName(file.getOriginalFilename())
                .storedFileName(storedName)
                .filePath(filePath)
                .fileType(contentType)
                .fileSize(file.getSize())
                .category(parseDocCategory(category))
                .description(description)
                .build();

        doc = documentRepository.save(doc);
        auditService.log(user, complaint, "DOCUMENT_UPLOADED", "Uploaded: " + file.getOriginalFilename());

        return ResponseEntity.ok(Map.of(
                "id", doc.getId(),
                "fileName", doc.getOriginalFileName(),
                "fileType", doc.getFileType(),
                "fileSize", doc.getFileSize(),
                "category", doc.getCategory().name(),
                "verificationStatus", doc.getVerificationStatus().name(),
                "uploadedAt", doc.getUploadedAt()
        ));
    }

    @GetMapping("/complaint/{complaintId}")
    public ResponseEntity<?> getDocuments(@PathVariable Long complaintId,
                                           @AuthenticationPrincipal User user) {
        Complaint complaint = complaintService.findById(complaintId)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        List<Document> docs = documentRepository.findByComplaintOrderByUploadedAtDesc(complaint);
        return ResponseEntity.ok(docs.stream().map(d -> Map.of(
                "id", d.getId(),
                "fileName", d.getOriginalFileName(),
                "fileType", d.getFileType(),
                "fileSize", d.getFileSize(),
                "category", d.getCategory() != null ? d.getCategory().name() : "OTHER",
                "verificationStatus", d.getVerificationStatus().name(),
                "uploadedBy", d.getUploadedBy() != null ? d.getUploadedBy().getFullName() : "Unknown",
                "description", d.getDescription() != null ? d.getDescription() : "",
                "uploadedAt", d.getUploadedAt()
        )).collect(Collectors.toList()));
    }

    @PatchMapping("/{id}/verify")
    public ResponseEntity<?> verifyDocument(@PathVariable Long id,
                                             @RequestBody Map<String, String> request,
                                             @AuthenticationPrincipal User user) {
        Document doc = documentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document not found"));

        Document.VerificationStatus status = Document.VerificationStatus.valueOf(
                request.get("status").toUpperCase());
        doc.setVerificationStatus(status);
        doc.setVerificationNotes(request.get("notes"));
        doc.setVerifiedBy(user);
        doc.setVerifiedAt(java.time.LocalDateTime.now());
        documentRepository.save(doc);

        auditService.log(user, doc.getComplaint(), "DOCUMENT_VERIFIED",
                "Document " + doc.getOriginalFileName() + " marked as " + status);

        return ResponseEntity.ok(Map.of("message", "Document verification status updated"));
    }

    private Document.DocumentCategory parseDocCategory(String category) {
        try { return Document.DocumentCategory.valueOf(category.toUpperCase()); }
        catch (Exception e) { return Document.DocumentCategory.OTHER; }
    }
}
