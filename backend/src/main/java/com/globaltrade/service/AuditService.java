package com.globaltrade.service;

import com.globaltrade.model.AuditLog;
import com.globaltrade.model.Complaint;
import com.globaltrade.model.User;
import com.globaltrade.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public void log(User user, Complaint complaint, String action, String details) {
        try {
            AuditLog auditLog = AuditLog.builder()
                    .user(user)
                    .complaint(complaint)
                    .action(action)
                    .details(details)
                    .build();
            auditLogRepository.save(auditLog);
        } catch (Exception e) {
            log.error("Failed to save audit log: {}", e.getMessage());
        }
    }
}
