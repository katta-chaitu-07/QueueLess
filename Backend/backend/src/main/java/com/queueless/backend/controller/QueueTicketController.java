
package com.queueless.backend.controller;

import com.queueless.backend.dto.QueueTicketResponse;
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

    public QueueTicketController(
            QueueTicketService queueTicketService) {

        this.queueTicketService = queueTicketService;
    }

    // Extract authenticated user's College PIN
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
    // Only STUDENT can create their own ticket
    @PostMapping
    @PreAuthorize("hasRole('STUDENT')")
    @ResponseStatus(HttpStatus.CREATED)
    public QueueTicketResponse createTicket(
            @RequestParam Long queueId,
            @RequestParam String collegePin,
            Authentication authentication) {

        String authenticatedCollegePin =
                getCollegePin(authentication);

        return queueTicketService.createTicket(
                queueId,
                collegePin,
                authenticatedCollegePin
        );
    }

    // GET TICKETS BY QUEUE
    // STAFF and ADMIN only
    @GetMapping("/queue/{queueId}")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public List<QueueTicketResponse> getTicketsByQueue(
            @PathVariable Long queueId) {

        return queueTicketService.getTicketsByQueue(queueId);
    }

    // GET TICKETS BY STUDENT
    // STUDENT can access only their own tickets
    @GetMapping("/student/{collegePin}")
    @PreAuthorize("hasRole('STUDENT')")
    public List<QueueTicketResponse> getTicketsByStudent(
            @PathVariable String collegePin,
            Authentication authentication) {

        String authenticatedCollegePin =
                getCollegePin(authentication);

        return queueTicketService.getTicketsByStudent(
                collegePin,
                authenticatedCollegePin
        );
    }

    // UPDATE TICKET STATUS
    // STAFF and ADMIN only
    @PatchMapping("/{ticketId}/status")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public QueueTicketResponse updateTicketStatus(
            @PathVariable Long ticketId,
            @RequestParam String status) {

        return queueTicketService.updateTicketStatus(
                ticketId,
                status
        );
    }

    // COUNT WAITING TICKETS
    // All authenticated roles can access
    @GetMapping("/queue/{queueId}/waiting-count")
    @PreAuthorize("hasAnyRole('STUDENT', 'STAFF', 'ADMIN')")
    public long countWaitingTickets(
            @PathVariable Long queueId) {

        return queueTicketService.countWaitingTickets(queueId);
    }
}
