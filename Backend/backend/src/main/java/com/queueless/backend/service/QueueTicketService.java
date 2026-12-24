
package com.queueless.backend.service;

import com.queueless.backend.dto.QueueTicketResponse;
import com.queueless.backend.dto.QueueSummaryResponse;
import com.queueless.backend.entity.Queue;
import com.queueless.backend.entity.QueueTicket;
import com.queueless.backend.entity.User;
import com.queueless.backend.enums.TicketStatus;
import com.queueless.backend.repository.QueueRepository;
import com.queueless.backend.repository.QueueTicketRepository;
import com.queueless.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
public class QueueTicketService {

    private final QueueTicketRepository queueTicketRepository;
    private final QueueRepository queueRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public QueueTicketService(
            QueueTicketRepository queueTicketRepository,
            QueueRepository queueRepository,
            UserRepository userRepository,
            NotificationService notificationService) {

        this.queueTicketRepository = queueTicketRepository;
        this.queueRepository = queueRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    // CREATE TICKET
    @Transactional
    public QueueTicketResponse createTicket(
            Long queueId,
            String collegePin,
            String authenticatedCollegePin) {

        if (collegePin == null
                || authenticatedCollegePin == null
                || !collegePin.equals(authenticatedCollegePin)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only create tickets for yourself"
            );
        }

        Queue queue = queueRepository.findById(queueId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Queue not found"
                ));

        User user = userRepository.findById(authenticatedCollegePin)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        QueueTicket ticket = new QueueTicket();

        ticket.setTicketNumber(
                "QT-" + UUID.randomUUID().toString().substring(0, 8)
        );

        ticket.setPosition(
                (int) queueTicketRepository
                        .countByQueueQueueIdAndStatus(
                                queueId,
                                TicketStatus.WAITING
                        ) + 1
        );

        ticket.setStatus(TicketStatus.WAITING);
        ticket.setQueue(queue);
        ticket.setUser(user);

        QueueTicket savedTicket =
                queueTicketRepository.save(ticket);

        return convertToResponse(savedTicket);
    }

    // GET TICKETS BY QUEUE
    @Transactional(readOnly = true)
    public List<QueueTicketResponse> getTicketsByQueue(Long queueId) {

        if (!queueRepository.existsById(queueId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Queue not found"
            );
        }

        return queueTicketRepository.findByQueueQueueId(queueId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // GET TICKETS BY STUDENT
    @Transactional(readOnly = true)
    public List<QueueTicketResponse> getTicketsByStudent(
            String requestedCollegePin,
            String authenticatedCollegePin) {

        if (requestedCollegePin == null
                || authenticatedCollegePin == null
                || !requestedCollegePin.equals(authenticatedCollegePin)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only view your own tickets"
            );
        }

        if (!userRepository.existsById(authenticatedCollegePin)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "User not found"
            );
        }

        return queueTicketRepository
                .findByUserCollegePin(authenticatedCollegePin)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // CALL NEXT STUDENT
    @Transactional
    public QueueTicketResponse callNextStudent(Long queueId) {

        queueRepository.findByIdForUpdate(queueId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Queue not found"
                ));

        QueueTicket nextTicket = queueTicketRepository
                .findFirstByQueueQueueIdAndStatusOrderByPositionAscCreatedAtAsc(
                        queueId,
                        TicketStatus.WAITING
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "No waiting tickets available"
                ));

        nextTicket.setStatus(TicketStatus.SERVING);

        QueueTicket savedTicket =
                queueTicketRepository.save(nextTicket);

        // Create notification for the student
        notificationService.createNotification(
                savedTicket.getUser().getCollegePin(),
                "Your turn has been called!",
                "Your ticket " + savedTicket.getTicketNumber()
                        + " is now being served at "
                        + savedTicket.getQueue().getQueueName() + ".",
                "TICKET"
        );

        return convertToResponse(savedTicket);
    }

    // SKIP STUDENT
    @Transactional
    public QueueTicketResponse skipTicket(Long ticketId) {

        QueueTicket ticket = queueTicketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"
                ));

        if (ticket.getStatus() != TicketStatus.SERVING) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only a currently serving ticket can be skipped"
            );
        }

        ticket.setStatus(TicketStatus.SKIPPED);

        return convertToResponse(
                queueTicketRepository.save(ticket)
        );
    }

    // UPDATE TICKET STATUS
    @Transactional
    public QueueTicketResponse updateTicketStatus(
            Long ticketId,
            String status) {

        QueueTicket ticket = queueTicketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"
                ));

        if (status == null || status.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ticket status is required"
            );
        }

        TicketStatus newStatus;

        try {
            newStatus = TicketStatus.valueOf(
                    status.trim().toUpperCase()
            );
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid ticket status. Allowed values: "
                            + "WAITING, SERVING, COMPLETED, CANCELLED, SKIPPED"
            );
        }

        TicketStatus currentStatus = ticket.getStatus();

        boolean validTransition =
                (currentStatus == TicketStatus.WAITING
                        && (newStatus == TicketStatus.SERVING
                        || newStatus == TicketStatus.CANCELLED))
                        ||
                        (currentStatus == TicketStatus.SERVING
                                && (newStatus == TicketStatus.COMPLETED
                                || newStatus == TicketStatus.CANCELLED
                                || newStatus == TicketStatus.SKIPPED));

        if (!validTransition) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Invalid ticket status transition: "
                            + currentStatus + " -> " + newStatus
            );
        }

        ticket.setStatus(newStatus);

        return convertToResponse(
                queueTicketRepository.save(ticket)
        );
    }

    // CANCEL STUDENT TICKET
    @Transactional
    public QueueTicketResponse cancelStudentTicket(
            Long ticketId,
            String authenticatedCollegePin) {

        QueueTicket ticket = queueTicketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"
                ));

        if (authenticatedCollegePin == null
                || !authenticatedCollegePin.equals(
                ticket.getUser().getCollegePin())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only cancel your own tickets"
            );
        }

        if (ticket.getStatus() != TicketStatus.WAITING) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only waiting tickets can be cancelled"
            );
        }

        ticket.setStatus(TicketStatus.CANCELLED);

        return convertToResponse(
                queueTicketRepository.save(ticket)
        );
    }

    // COUNT WAITING TICKETS
    @Transactional(readOnly = true)
    public long countWaitingTickets(Long queueId) {

        if (!queueRepository.existsById(queueId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Queue not found"
            );
        }

        return queueTicketRepository
                .countByQueueQueueIdAndStatus(
                        queueId,
                        TicketStatus.WAITING
                );
    }

    // QUEUE DASHBOARD SUMMARY
    @Transactional(readOnly = true)
    public QueueSummaryResponse getQueueSummary(Long queueId) {

        if (!queueRepository.existsById(queueId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Queue not found"
            );
        }

        long waitingCount =
                queueTicketRepository.countByQueueQueueIdAndStatus(
                        queueId, TicketStatus.WAITING
                );

        long servingCount =
                queueTicketRepository.countByQueueQueueIdAndStatus(
                        queueId, TicketStatus.SERVING
                );

        long completedCount =
                queueTicketRepository.countByQueueQueueIdAndStatus(
                        queueId, TicketStatus.COMPLETED
                );

        long skippedCount =
                queueTicketRepository.countByQueueQueueIdAndStatus(
                        queueId, TicketStatus.SKIPPED
                );

        long cancelledCount =
                queueTicketRepository.countByQueueQueueIdAndStatus(
                        queueId, TicketStatus.CANCELLED
                );

        long totalTickets =
                queueTicketRepository.countByQueueQueueId(queueId);

        return new QueueSummaryResponse(
                queueId,
                waitingCount,
                servingCount,
                completedCount,
                skippedCount,
                cancelledCount,
                totalTickets
        );
    }

    // CONVERT ENTITY TO DTO
    private QueueTicketResponse convertToResponse(
            QueueTicket ticket) {

        return new QueueTicketResponse(
                ticket.getTicketId(),
                ticket.getTicketNumber(),
                ticket.getPosition(),
                ticket.getStatus().name(),
                ticket.getCreatedAt(),
                ticket.getQueue().getQueueId(),
                ticket.getQueue().getQueueName(),
                ticket.getUser().getCollegePin()
        );
    }
}
