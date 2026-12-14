
package com.queueless.backend.repository;

import com.queueless.backend.entity.QueueTicket;
import com.queueless.backend.enums.TicketStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QueueTicketRepository
        extends JpaRepository<QueueTicket, Long> {

    List<QueueTicket> findByQueueQueueId(Long queueId);

    List<QueueTicket> findByUserCollegePin(String collegePin);

    long countByQueueQueueIdAndStatus(
            Long queueId,
            TicketStatus status
    );
}
