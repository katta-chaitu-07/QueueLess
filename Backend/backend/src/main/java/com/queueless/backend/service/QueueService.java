package com.queueless.backend.service;

import com.queueless.backend.entity.Queue;
import com.queueless.backend.repository.QueueRepository;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class QueueService {

    private final QueueRepository queueRepository;

    public QueueService(QueueRepository queueRepository) {
        this.queueRepository = queueRepository;
    }

    public Queue createQueue(Queue queue) {
        return queueRepository.save(queue);
    }

    public List<Queue> getAllQueues() {
        return queueRepository.findAll();
    }

    public Optional<Queue> getQueueById(Long id) {
        return queueRepository.findById(id);
    }

    public List<Queue> getQueuesByDepartment(Long departmentId) {
        return queueRepository.findByDepartmentDepartmentId(departmentId);
    }

    public void deleteQueue(Long id) {
        queueRepository.deleteById(id);
    }
}