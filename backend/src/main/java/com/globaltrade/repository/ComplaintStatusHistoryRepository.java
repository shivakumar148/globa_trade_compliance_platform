package com.globaltrade.repository;

import com.globaltrade.model.ComplaintStatusHistory;
import com.globaltrade.model.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComplaintStatusHistoryRepository extends JpaRepository<ComplaintStatusHistory, Long> {
    List<ComplaintStatusHistory> findByComplaintOrderByCreatedAtAsc(Complaint complaint);
}
