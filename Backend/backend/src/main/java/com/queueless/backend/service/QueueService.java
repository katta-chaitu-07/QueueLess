
package com.queueless.backend.service;

import com.queueless.backend.dto.CreateQueueRequest;
import com.queueless.backend.dto.QueueResponse;
import com.queueless.backend.entity.Department;
import com.queueless.backend.entity.Queue;
import com.queueless.backend.repository.DepartmentRepository;
import com.queueless.backend.repository.QueueRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class QueueService {

    private final QueueRepository queueRepository;
    private final DepartmentRepository departmentRepository;

    public QueueService(
            QueueRepository queueRepository,
            DepartmentRepository departmentRepository) {

        this.queueRepository = queueRepository;
        this.departmentRepository = departmentRepository;
    }

    @Transactional
    public QueueResponse createQueue(CreateQueueRequest request) {

        Department department = departmentRepository
                .findById(request.getDepartmentId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Department not found"
                ));

        Queue queue = new Queue();
        queue.setQueueName(request.getQueueName());
        queue.setDescription(request.getDescription());
        queue.setDepartment(department);
        queue.setActive(true);

        Queue savedQueue = queueRepository.save(queue);

        return convertToResponse(savedQueue);
    }

    @Transactional(readOnly = true)
    public List<QueueResponse> getAllQueues() {

        return queueRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public Optional<QueueResponse> getQueueById(Long id) {

        return queueRepository.findById(id)
                .map(this::convertToResponse);
    }

    @Transactional(readOnly = true)
    public List<QueueResponse> getQueuesByDepartment(Long departmentId) {

        return queueRepository
                .findByDepartmentDepartmentId(departmentId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional
    public void deleteQueue(Long id) {
        queueRepository.deleteById(id);
    }

    private QueueResponse convertToResponse(Queue queue) {

        return new QueueResponse(
                queue.getQueueId(),
                queue.getQueueName(),
                queue.getDescription(),
                queue.isActive(),
                queue.getDepartment().getDepartmentId()
        );
    }
}
