
package com.queueless.backend.repository;

import com.queueless.backend.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface NotificationRepository
        extends JpaRepository<Notification, Long> {

    // Get all notifications belonging to a user
    List<Notification> findByUserCollegePinOrderByCreatedAtDesc(
            String collegePin
    );

    // Get only unread notifications
    List<Notification> findByUserCollegePinAndReadFalseOrderByCreatedAtDesc(
            String collegePin
    );

    // Count unread notifications
    long countByUserCollegePinAndReadFalse(String collegePin);

    // Find a notification belonging to a particular user
    Optional<Notification> findByNotificationIdAndUserCollegePin(
            Long notificationId,
            String collegePin
    );
}
