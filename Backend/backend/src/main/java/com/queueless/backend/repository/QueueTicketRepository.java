
package com.queueless.backend.repository;

import com.queueless.backend.entity.QueueTicket;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QueueTicketRepository
        extends JpaRepository<QueueTicket, Long> {

    // Find all tickets belonging to a particular queue
    List<QueueTicket> findByQueueQueueId(Long queueId);

    // Find all tickets belonging to a particular student
    List<QueueTicket> findByUserCollegePin(String collegePin);

    // Check whether a ticket number already exists
    boolean existsByTicketNumber(String ticketNumber);

    // Count waiting tickets in a particular queue
    long countByQueueQueueIdAndStatus(Long queueId, String status);
}
