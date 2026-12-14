
package com.queueless.backend.service;

import com.queueless.backend.dto.QueueTicketResponse;
import com.queueless.backend.entity.Queue;
import com.queueless.backend.entity.QueueTicket;
import com.queueless.backend.entity.User;
import com.queueless.backend.enums.TicketStatus;
import com.queueless.backend.repository.QueueRepository;
import com.queueless.backend.repository.QueueTicketRepository;
import com.queueless.backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class QueueTicketService {

    private final QueueTicketRepository queueTicketRepository;
    private final QueueRepository queueRepository;
    private final UserRepository userRepository;

    // Constructor Injection
    public QueueTicketService(
            QueueTicketRepository queueTicketRepository,
            QueueRepository queueRepository,
            UserRepository userRepository) {

        this.queueTicketRepository = queueTicketRepository;
        this.queueRepository = queueRepository;
        this.userRepository = userRepository;
    }

    // Create ticket
    @Transactional
    public QueueTicketResponse createTicket(
            Long queueId,
            String collegePin) {

        Queue queue = queueRepository.findById(queueId)
                .orElseThrow(() ->
                        new RuntimeException("Queue not found"));

        User user = userRepository.findById(collegePin)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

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

    // Get tickets by queue
    @Transactional(readOnly = true)
    public List<QueueTicketResponse> getTicketsByQueue(
            Long queueId) {

        List<QueueTicket> tickets =
                queueTicketRepository.findByQueueQueueId(queueId);

        return tickets.stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get tickets by student
    @Transactional(readOnly = true)
    public List<QueueTicketResponse> getTicketsByStudent(
            String collegePin) {

        List<QueueTicket> tickets =
                queueTicketRepository.findByUserCollegePin(collegePin);

        return tickets.stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Convert entity to DTO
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

    // Update ticket status
    @Transactional
    public QueueTicketResponse updateTicketStatus(
            Long ticketId,
            String status) {

        QueueTicket ticket = queueTicketRepository.findById(ticketId)
                .orElseThrow(() ->
                        new RuntimeException("Ticket not found"));

        TicketStatus newStatus;

        try {
            newStatus = TicketStatus.valueOf(
                    status.trim().toUpperCase()
            );
        } catch (IllegalArgumentException | NullPointerException ex) {
            throw new IllegalArgumentException(
                    "Invalid ticket status. Allowed values: "
                            + "WAITING, SERVING, COMPLETED, CANCELLED"
            );
        }

        ticket.setStatus(newStatus);

        QueueTicket updatedTicket =
                queueTicketRepository.save(ticket);

        return convertToResponse(updatedTicket);
    }

    // Count waiting tickets
    @Transactional(readOnly = true)
    public long countWaitingTickets(Long queueId) {

        return queueTicketRepository
                .countByQueueQueueIdAndStatus(
                        queueId,
                        TicketStatus.WAITING
                );
    }
}
