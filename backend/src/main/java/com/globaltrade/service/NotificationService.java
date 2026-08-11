package com.globaltrade.service;

import com.globaltrade.model.*;
import com.globaltrade.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public void notify(User user, Complaint complaint, String title, String message,
                       Notification.NotificationType type) {
        Notification notification = Notification.builder()
                .user(user)
                .complaint(complaint)
                .title(title)
                .message(message)
                .type(type)
                .isRead(false)
                .build();
        notificationRepository.save(notification);
        log.info("Notification sent to {}: {}", user.getEmail(), title);
    }

    public void notifyStatusChange(Complaint complaint, Complaint.ComplaintStatus newStatus) {
        String title = "Complaint Status Updated";
        String message = String.format("Complaint %s status changed to %s",
                complaint.getCaseNumber(), newStatus.name().replace("_", " "));

        if (complaint.getComplainant() != null) {
            notify(complaint.getComplainant(), complaint, title, message,
                    Notification.NotificationType.NEW_COMPLAINT);
        }
        if (complaint.getRespondent() != null) {
            notify(complaint.getRespondent(), complaint, title, message,
                    Notification.NotificationType.NEW_COMPLAINT);
        }
    }

    public List<Notification> getUserNotifications(User user) {
        return notificationRepository.findByUserOrderByCreatedAtDesc(user);
    }

    public long getUnreadCount(User user) {
        return notificationRepository.countByUserAndIsReadFalse(user);
    }

    public void markAllRead(User user) {
        List<Notification> unread = notificationRepository.findByUserAndIsReadFalse(user);
        unread.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(unread);
    }
}
