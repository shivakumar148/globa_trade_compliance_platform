package com.globaltrade.repository;

import com.globaltrade.model.Complaint;
import com.globaltrade.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    Optional<Complaint> findByCaseNumber(String caseNumber);

    Page<Complaint> findByComplainant(User complainant, Pageable pageable);

    Page<Complaint> findByRespondent(User respondent, Pageable pageable);

    Page<Complaint> findByAssignedOfficer(User officer, Pageable pageable);

    List<Complaint> findByStatus(Complaint.ComplaintStatus status);

    List<Complaint> findBySlaDeadlineBefore(LocalDateTime deadline);

    @Query("SELECT c FROM Complaint c WHERE " +
           "(:status IS NULL OR c.status = :status) AND " +
           "(:severity IS NULL OR c.severity = :severity) AND " +
           "(:category IS NULL OR c.category = :category) AND " +
           "(:search IS NULL OR LOWER(c.title) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           " LOWER(c.caseNumber) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Complaint> findWithFilters(
            @Param("status") Complaint.ComplaintStatus status,
            @Param("severity") Complaint.Severity severity,
            @Param("category") Complaint.Category category,
            @Param("search") String search,
            Pageable pageable
    );

    @Query("SELECT COUNT(c) FROM Complaint c WHERE c.status = :status")
    long countByStatus(@Param("status") Complaint.ComplaintStatus status);

    @Query("SELECT c.category, COUNT(c) FROM Complaint c GROUP BY c.category")
    List<Object[]> countByCategory();

    @Query("SELECT c.countryOfOrigin, COUNT(c) FROM Complaint c GROUP BY c.countryOfOrigin")
    List<Object[]> countByCountry();

    @Query("SELECT MONTH(c.createdAt), COUNT(c) FROM Complaint c WHERE YEAR(c.createdAt) = :year GROUP BY MONTH(c.createdAt)")
    List<Object[]> countByMonth(@Param("year") int year);

    @Query("SELECT c FROM Complaint c WHERE " +
           "(c.invoiceNumber = :invoiceNumber OR c.contractNumber = :contractNumber) AND c.id != :excludeId")
    List<Complaint> findPotentialDuplicates(
            @Param("invoiceNumber") String invoiceNumber,
            @Param("contractNumber") String contractNumber,
            @Param("excludeId") Long excludeId
    );
}
