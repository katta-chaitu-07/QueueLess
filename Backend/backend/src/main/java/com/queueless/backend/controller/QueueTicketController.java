
package com.queueless.backend.controller;

import com.queueless.backend.dto.QueueTicketResponse;
import com.queueless.backend.dto.QueueSummaryResponse;
import com.queueless.backend.entity.User;
import com.queueless.backend.service.QueueTicketService;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/queue-tickets")
public class QueueTicketController {

    private final QueueTicketService queueTicketService;

    public QueueTicketController(QueueTicketService queueTicketService) {
        this.queueTicketService = queueTicketService;
    }

    private String getCollegePin(Authentication authentication) {

        if (authentication == null
                || !(authentication.getPrincipal() instanceof User user)) {

            throw new AuthenticationCredentialsNotFoundException(
                    "Authenticated user not found"
            );
        }

        return user.getCollegePin();
    }

    // CREATE TICKET
    @PostMapping
    @PreAuthorize("hasRole('STUDENT')")
    @ResponseStatus(HttpStatus.CREATED)
    public QueueTicketResponse createTicket(
            @RequestParam Long queueId,
            @RequestParam String collegePin,
            Authentication authentication) {

        return queueTicketService.createTicket(
                queueId,
                collegePin,
                getCollegePin(authentication)
        );
    }

    // GET TICKETS BY QUEUE
    @GetMapping("/queue/{queueId}")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public List<QueueTicketResponse> getTicketsByQueue(
            @PathVariable Long queueId) {

        return queueTicketService.getTicketsByQueue(queueId);
    }

    // GET TICKETS BY STUDENT
    @GetMapping("/student/{collegePin}")
    @PreAuthorize("hasRole('STUDENT')")
    public List<QueueTicketResponse> getTicketsByStudent(
            @PathVariable String collegePin,
            Authentication authentication) {

        return queueTicketService.getTicketsByStudent(
                collegePin,
                getCollegePin(authentication)
        );
    }

    // CALL NEXT STUDENT
    @PostMapping("/queue/{queueId}/call-next")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public QueueTicketResponse callNextStudent(
            @PathVariable Long queueId) {

        return queueTicketService.callNextStudent(queueId);
    }

    // SKIP STUDENT
    @PatchMapping("/{ticketId}/skip")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public QueueTicketResponse skipTicket(
            @PathVariable Long ticketId) {

        return queueTicketService.skipTicket(ticketId);
    }

    // UPDATE TICKET STATUS
    @PatchMapping("/{ticketId}/status")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public QueueTicketResponse updateTicketStatus(
            @PathVariable Long ticketId,
            @RequestParam String status) {

        return queueTicketService.updateTicketStatus(ticketId, status);
    }

    // CANCEL STUDENT TICKET
    @PatchMapping("/{ticketId}/cancel")
    @PreAuthorize("hasRole('STUDENT')")
    public QueueTicketResponse cancelStudentTicket(
            @PathVariable Long ticketId,
            Authentication authentication) {

        return queueTicketService.cancelStudentTicket(
                ticketId,
                getCollegePin(authentication)
        );
    }

    // COUNT WAITING TICKETS
    @GetMapping("/queue/{queueId}/waiting-count")
    @PreAuthorize("hasAnyRole('STUDENT', 'STAFF', 'ADMIN')")
    public long countWaitingTickets(
            @PathVariable Long queueId) {

        return queueTicketService.countWaitingTickets(queueId);
    }

    // QUEUE DASHBOARD SUMMARY
    @GetMapping("/queue/{queueId}/summary")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public QueueSummaryResponse getQueueSummary(
            @PathVariable Long queueId) {

        return queueTicketService.getQueueSummary(queueId);
    }
}
