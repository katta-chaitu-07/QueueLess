package com.queueless.backend.repository;

import com.queueless.backend.entity.Queue;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QueueRepository extends JpaRepository<Queue, Long> {

    List<Queue> findByDepartmentDepartmentId(Long departmentId);

    boolean existsByQueueName(String queueName);
}