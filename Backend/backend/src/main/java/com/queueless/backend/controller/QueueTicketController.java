
package com.queueless.backend.controller;

import com.queueless.backend.entity.QueueTicket;
import com.queueless.backend.service.QueueTicketService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/queue-tickets")
public class QueueTicketController {

    private final QueueTicketService queueTicketService;

    // Constructor Injection
    public QueueTicketController(
            QueueTicketService queueTicketService) {
        this.queueTicketService = queueTicketService;
    }

    // Create a ticket
    @PostMapping
    public QueueTicket createTicket(
            @RequestParam Long queueId,
            @RequestParam String collegePin) {

        return queueTicketService.createTicket(
                queueId, collegePin);
    }

    // Get tickets by queue ID
    @GetMapping("/queue/{queueId}")
    public List<QueueTicket> getTicketsByQueue(
            @PathVariable Long queueId) {

        return queueTicketService.getTicketsByQueue(queueId);
    }

    // Get tickets by student PIN
    @GetMapping("/student/{collegePin}")
    public List<QueueTicket> getTicketsByStudent(
            @PathVariable String collegePin) {

        return queueTicketService.getTicketsByStudent(collegePin);
    }

    // Update ticket status
    @PatchMapping("/{ticketId}/status")
    public QueueTicket updateTicketStatus(
            @PathVariable Long ticketId,
            @RequestParam String status) {

        return queueTicketService.updateTicketStatus(
                ticketId, status);
    }

    // Count waiting tickets
    @GetMapping("/queue/{queueId}/waiting-count")
    public long countWaitingTickets(
            @PathVariable Long queueId) {

        return queueTicketService.countWaitingTickets(queueId);
    }
}
