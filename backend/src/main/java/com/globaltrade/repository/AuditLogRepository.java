package com.globaltrade.repository;

import com.globaltrade.model.AuditLog;
import com.globaltrade.model.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findByComplaintOrderByCreatedAtAsc(Complaint complaint);
    List<AuditLog> findTop50ByOrderByCreatedAtDesc();
}
