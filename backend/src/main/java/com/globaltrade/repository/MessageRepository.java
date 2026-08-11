package com.globaltrade.repository;

import com.globaltrade.model.Message;
import com.globaltrade.model.Complaint;
import com.globaltrade.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {
    List<Message> findByComplaintOrderBySentAtAsc(Complaint complaint);
    long countByUserAndIsReadFalse(User user);
    List<Message> findByUserAndIsReadFalse(User user);
}
