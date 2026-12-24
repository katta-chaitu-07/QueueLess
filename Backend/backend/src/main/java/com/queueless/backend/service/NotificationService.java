
package com.queueless.backend.service;

import com.queueless.backend.dto.NotificationResponse;
import com.queueless.backend.entity.Notification;
import com.queueless.backend.entity.User;
import com.queueless.backend.repository.NotificationRepository;
import com.queueless.backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository
    ) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    // Create notification
    public NotificationResponse createNotification(
            String collegePin,
            String title,
            String message,
            String type
    ) {

        User user = userRepository.findById(collegePin)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Notification notification = new Notification();

        notification.setUser(user);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);

        Notification saved =
                notificationRepository.save(notification);

        return convertToResponse(saved);
    }

    // Get all notifications
    @Transactional(readOnly = true)
    public List<NotificationResponse> getNotifications(
            String collegePin
    ) {

        return notificationRepository
                .findByUserCollegePinOrderByCreatedAtDesc(collegePin)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get unread notifications
    @Transactional(readOnly = true)
    public List<NotificationResponse> getUnreadNotifications(
            String collegePin
    ) {

        return notificationRepository
                .findByUserCollegePinAndReadFalseOrderByCreatedAtDesc(
                        collegePin
                )
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get unread notification count
    public long getUnreadCount(String collegePin) {

        return notificationRepository
                .countByUserCollegePinAndReadFalse(collegePin);
    }

    // Mark notification as read
    @Transactional
    public NotificationResponse markAsRead(
            Long notificationId,
            String collegePin
    ) {

        Notification notification = notificationRepository
                .findByNotificationIdAndUserCollegePin(
                        notificationId,
                        collegePin
                )
                .orElseThrow(() ->
                        new RuntimeException("Notification not found"));

        notification.setRead(true);

        Notification updated =
                notificationRepository.save(notification);

        return convertToResponse(updated);
    }

    // Convert Entity into DTO
    private NotificationResponse convertToResponse(
            Notification notification
    ) {

        return new NotificationResponse(
                notification.getNotificationId(),
                notification.getTitle(),
                notification.getMessage(),
                notification.getType(),
                notification.isRead(),
                notification.getCreatedAt()
        );
    }
}
