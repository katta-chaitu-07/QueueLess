
package com.queueless.backend.controller;

import com.queueless.backend.dto.CreateQueueRequest;
import com.queueless.backend.dto.QueueResponse;
import com.queueless.backend.service.QueueService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/queues")
public class QueueController {

    private final QueueService queueService;

    public QueueController(QueueService queueService) {
        this.queueService = queueService;
    }

    // STAFF and ADMIN can create queues
    @PostMapping
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public ResponseEntity<QueueResponse> createQueue(
            @RequestBody CreateQueueRequest request) {

        QueueResponse queue = queueService.createQueue(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(queue);
    }

    // All authenticated roles can view all queues
    @GetMapping
    @PreAuthorize("hasAnyRole('STUDENT', 'STAFF', 'ADMIN')")
    public ResponseEntity<List<QueueResponse>> getAllQueues() {

        return ResponseEntity.ok(queueService.getAllQueues());
    }

    // All authenticated roles can view a queue by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('STUDENT', 'STAFF', 'ADMIN')")
    public ResponseEntity<QueueResponse> getQueueById(
            @PathVariable Long id) {

        return queueService.getQueueById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // All authenticated roles can view queues by department
    @GetMapping("/department/{departmentId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'STAFF', 'ADMIN')")
    public ResponseEntity<List<QueueResponse>> getQueuesByDepartment(
            @PathVariable Long departmentId) {

        return ResponseEntity.ok(
                queueService.getQueuesByDepartment(departmentId)
        );
    }

    // Only ADMIN can delete queues
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteQueue(
            @PathVariable Long id) {

        queueService.deleteQueue(id);

        return ResponseEntity.noContent().build();
    }
}
