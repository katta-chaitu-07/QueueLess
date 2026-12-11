
package com.queueless.backend.controller;

import com.queueless.backend.dto.CreateQueueRequest;
import com.queueless.backend.entity.Queue;
import com.queueless.backend.service.QueueService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/queues")
public class QueueController {

    private final QueueService queueService;

    public QueueController(QueueService queueService) {
        this.queueService = queueService;
    }

    // Create a new queue
    @PostMapping
    public ResponseEntity<Queue> createQueue(
            @RequestBody CreateQueueRequest request) {

        Queue queue = queueService.createQueue(request);

        return new ResponseEntity<>(queue, HttpStatus.CREATED);
    }

    // Get all queues
    @GetMapping
    public ResponseEntity<List<Queue>> getAllQueues() {

        return ResponseEntity.ok(queueService.getAllQueues());
    }

    // Get queue by ID
    @GetMapping("/{id}")
    public ResponseEntity<Queue> getQueueById(
            @PathVariable Long id) {

        return queueService.getQueueById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Get queues by department
    @GetMapping("/department/{departmentId}")
    public ResponseEntity<List<Queue>> getQueuesByDepartment(
            @PathVariable Long departmentId) {

        return ResponseEntity.ok(
                queueService.getQueuesByDepartment(departmentId)
        );
    }

    // Delete queue
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteQueue(
            @PathVariable Long id) {

        queueService.deleteQueue(id);

        return ResponseEntity.noContent().build();
    }
}
