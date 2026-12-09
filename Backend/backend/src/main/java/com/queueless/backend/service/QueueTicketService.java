
package com.queueless.backend.service;

import com.queueless.backend.entity.Queue;
import com.queueless.backend.entity.QueueTicket;
import com.queueless.backend.entity.User;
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

    // Create a new ticket
    @Transactional
    public QueueTicket createTicket(Long queueId, String collegePin) {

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
                                queueId, "WAITING") + 1
        );

        ticket.setStatus("WAITING");
        ticket.setQueue(queue);
        ticket.setUser(user);

        return queueTicketRepository.save(ticket);
    }

    // Get tickets by queue ID
    public List<QueueTicket> getTicketsByQueue(Long queueId) {
        return queueTicketRepository.findByQueueQueueId(queueId);
    }

    // Get tickets by student PIN
    public List<QueueTicket> getTicketsByStudent(String collegePin) {
        return queueTicketRepository.findByUserCollegePin(collegePin);
    }

    // Update ticket status
    public QueueTicket updateTicketStatus(Long ticketId, String status) {

        QueueTicket ticket = queueTicketRepository.findById(ticketId)
                .orElseThrow(() ->
                        new RuntimeException("Ticket not found"));

        ticket.setStatus(status);

        return queueTicketRepository.save(ticket);
    }

    // Count waiting tickets
    public long countWaitingTickets(Long queueId) {
        return queueTicketRepository
                .countByQueueQueueIdAndStatus(queueId, "WAITING");
    }
}
