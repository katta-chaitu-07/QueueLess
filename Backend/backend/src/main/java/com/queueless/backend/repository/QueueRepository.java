
package com.queueless.backend.repository;

import com.queueless.backend.entity.Queue;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface QueueRepository extends JpaRepository<Queue, Long> {

    // Find all queues belonging to a department
    List<Queue> findByDepartmentDepartmentId(Long departmentId);

    // Check whether a queue name already exists
    boolean existsByQueueName(String queueName);

    // Lock a queue while processing its next ticket
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT q FROM Queue q WHERE q.queueId = :queueId")
    Optional<Queue> findByIdForUpdate(
            @Param("queueId") Long queueId
    );
}
