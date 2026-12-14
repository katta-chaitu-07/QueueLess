
package com.queueless.backend.controller;

import com.queueless.backend.dto.QueueTicketResponse;
import com.queueless.backend.service.QueueTicketService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/queue-tickets")
public class QueueTicketController {

    private final QueueTicketService queueTicketService;

    public QueueTicketController(
            QueueTicketService queueTicketService) {

        this.queueTicketService = queueTicketService;
    }

    // Create ticket
    @PostMapping
    public QueueTicketResponse createTicket(
            @RequestParam Long queueId,
            @RequestParam String collegePin) {

        return queueTicketService.createTicket(
                queueId,
                collegePin
        );
    }

    // Get tickets by queue
    @GetMapping("/queue/{queueId}")
    public List<QueueTicketResponse> getTicketsByQueue(
            @PathVariable Long queueId) {

        return queueTicketService.getTicketsByQueue(queueId);
    }

    // Get tickets by student
    @GetMapping("/student/{collegePin}")
    public List<QueueTicketResponse> getTicketsByStudent(
            @PathVariable String collegePin) {

        return queueTicketService.getTicketsByStudent(collegePin);
    }

    // Update ticket status
    @PatchMapping("/{ticketId}/status")
    public QueueTicketResponse updateTicketStatus(
            @PathVariable Long ticketId,
            @RequestParam String status) {

        return queueTicketService.updateTicketStatus(
                ticketId,
                status
        );
    }

    // Count waiting tickets
    @GetMapping("/queue/{queueId}/waiting-count")
    public long countWaitingTickets(
            @PathVariable Long queueId) {

        return queueTicketService.countWaitingTickets(queueId);
    }
}
