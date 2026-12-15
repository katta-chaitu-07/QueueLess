
package com.queueless.backend.service;

import com.queueless.backend.dto.QueueTicketResponse;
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

    public QueueTicketService(
            QueueTicketRepository queueTicketRepository,
            QueueRepository queueRepository,
            UserRepository userRepository) {

        this.queueTicketRepository = queueTicketRepository;
        this.queueRepository = queueRepository;
        this.userRepository = userRepository;
    }

    // CREATE TICKET
    // A student can create a ticket only for themselves.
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
                "QT-" + UUID.randomUUID()
                        .toString().substring(0, 8)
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
    public List<QueueTicketResponse> getTicketsByQueue(
            Long queueId) {

        if (!queueRepository.existsById(queueId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Queue not found"
            );
        }

        List<QueueTicket> tickets =
                queueTicketRepository.findByQueueQueueId(queueId);

        return tickets.stream()
                .map(this::convertToResponse)
                .toList();
    }

    // GET TICKETS BY STUDENT
    // A student can only retrieve their own tickets.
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

        List<QueueTicket> tickets =
                queueTicketRepository.findByUserCollegePin(
                        authenticatedCollegePin
                );

        return tickets.stream()
                .map(this::convertToResponse)
                .toList();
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
                            + "WAITING, SERVING, COMPLETED, CANCELLED"
            );
        }

        ticket.setStatus(newStatus);

        QueueTicket updatedTicket =
                queueTicketRepository.save(ticket);

        return convertToResponse(updatedTicket);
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
}
