package com.globaltrade.repository;

import com.globaltrade.model.Negotiation;
import com.globaltrade.model.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NegotiationRepository extends JpaRepository<Negotiation, Long> {
    List<Negotiation> findByComplaintOrderByCreatedAtDesc(Complaint complaint);
    List<Negotiation> findByComplaintAndStatus(Complaint complaint, Negotiation.NegotiationStatus status);
}
