package com.queueless.backend.controller;

import com.queueless.backend.entity.Queue;
import com.queueless.backend.service.QueueService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/queues")
public class QueueController {

    private final QueueService queueService;

    public QueueController(QueueService queueService) {
        this.queueService = queueService;
    }

    @PostMapping
    public Queue createQueue(@RequestBody Queue queue) {
        return queueService.createQueue(queue);
    }

    @GetMapping
    public List<Queue> getAllQueues() {
        return queueService.getAllQueues();
    }

    @GetMapping("/{id}")
    public Optional<Queue> getQueueById(@PathVariable Long id) {
        return queueService.getQueueById(id);
    }

    @GetMapping("/department/{departmentId}")
    public List<Queue> getQueuesByDepartment(
            @PathVariable Long departmentId) {
        return queueService.getQueuesByDepartment(departmentId);
    }

    @DeleteMapping("/{id}")
    public String deleteQueue(@PathVariable Long id) {
        queueService.deleteQueue(id);
        return "Queue deleted successfully";
    }
}