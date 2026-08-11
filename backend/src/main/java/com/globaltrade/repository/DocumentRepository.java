package com.globaltrade.repository;

import com.globaltrade.model.Document;
import com.globaltrade.model.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByComplaint(Complaint complaint);
    List<Document> findByComplaintOrderByUploadedAtDesc(Complaint complaint);
}
