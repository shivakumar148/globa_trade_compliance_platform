package com.globaltrade.repository;

import com.globaltrade.model.Organization;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrganizationRepository extends JpaRepository<Organization, Long> {
    List<Organization> findByVerificationStatus(Organization.VerificationStatus status);
    List<Organization> findByCountry(String country);
    boolean existsByRegistrationNumber(String registrationNumber);
}
