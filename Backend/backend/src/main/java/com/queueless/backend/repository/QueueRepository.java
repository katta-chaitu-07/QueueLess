
package com.queueless.backend.repository;

import com.queueless.backend.entity.Queue;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QueueRepository extends JpaRepository<Queue, Long> {

    // Find all queues belonging to a department
    List<Queue> findByDepartmentDepartmentId(Long departmentId);

    // Check whether a queue name already exists
    boolean existsByQueueName(String queueName);
}
