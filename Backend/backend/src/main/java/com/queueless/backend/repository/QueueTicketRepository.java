
package com.queueless.backend.repository;

import com.queueless.backend.entity.QueueTicket;
import com.queueless.backend.enums.TicketStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface QueueTicketRepository
        extends JpaRepository<QueueTicket, Long> {

    // Find all tickets belonging to a queue
    List<QueueTicket> findByQueueQueueId(Long queueId);

    // Find all tickets belonging to a student
    List<QueueTicket> findByUserCollegePin(String collegePin);

    // Count tickets by queue and status
    long countByQueueQueueIdAndStatus(
            Long queueId,
            TicketStatus status
    );

    // Count all tickets belonging to a queue
    long countByQueueQueueId(Long queueId);

    // Find the next waiting ticket
    Optional<QueueTicket>
    findFirstByQueueQueueIdAndStatusOrderByPositionAscCreatedAtAsc(
            Long queueId,
            TicketStatus status
    );
}
