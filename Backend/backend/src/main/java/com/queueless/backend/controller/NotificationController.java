
package com.queueless.backend.controller;

import com.queueless.backend.dto.NotificationResponse;
import com.queueless.backend.entity.User;
import com.queueless.backend.service.NotificationService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(
            NotificationService notificationService
    ) {
        this.notificationService = notificationService;
    }

    // Get all notifications
    @GetMapping
    public ResponseEntity<List<NotificationResponse>> getNotifications(
            @AuthenticationPrincipal User user
    ) {

        System.out.println(
                "NOTIFICATION USER PIN: " + user.getCollegePin()
        );

        return ResponseEntity.ok(
                notificationService.getNotifications(
                        user.getCollegePin()
                )
        );
    }

    // Get unread notifications
    @GetMapping("/unread")
    public ResponseEntity<List<NotificationResponse>> getUnreadNotifications(
            @AuthenticationPrincipal User user
    ) {

        System.out.println(
                "UNREAD NOTIFICATION USER PIN: " + user.getCollegePin()
        );

        return ResponseEntity.ok(
                notificationService.getUnreadNotifications(
                        user.getCollegePin()
                )
        );
    }

    // Get unread notification count
    @GetMapping("/unread/count")
    public ResponseEntity<Long> getUnreadCount(
            @AuthenticationPrincipal User user
    ) {

        System.out.println(
                "UNREAD COUNT USER PIN: " + user.getCollegePin()
        );

        return ResponseEntity.ok(
                notificationService.getUnreadCount(
                        user.getCollegePin()
                )
        );
    }

    // Mark notification as read
    @PutMapping("/{notificationId}/read")
    public ResponseEntity<NotificationResponse> markAsRead(
            @PathVariable Long notificationId,
            @AuthenticationPrincipal User user
    ) {

        System.out.println(
                "MARK READ USER PIN: " + user.getCollegePin()
        );

        return ResponseEntity.ok(
                notificationService.markAsRead(
                        notificationId,
                        user.getCollegePin()
                )
        );
    }
}
