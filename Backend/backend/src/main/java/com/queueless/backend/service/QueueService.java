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

        if (request == null ||
                request.getQueueName() == null ||
                request.getQueueName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Queue name is required"
            );
        }

        String queueName = request.getQueueName().trim();

        Department department = departmentRepository
                .findById(request.getDepartmentId())
                .filter(Department::isActive)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Active department not found"
                ));

        boolean queueExists =
                queueRepository.existsByQueueNameIgnoreCaseAndDepartmentDepartmentId(
                        queueName,
                        department.getDepartmentId()
                );

        if (queueExists) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Queue already exists in this department"
            );
        }

        Queue queue = new Queue();
        queue.setQueueName(queueName);
        queue.setDescription(request.getDescription());
        queue.setDepartment(department);
        queue.setActive(true);

        Queue savedQueue = queueRepository.save(queue);

        return convertToResponse(savedQueue);
    }

    @Transactional(readOnly = true)
    public List<QueueResponse> getAllQueues() {

        return queueRepository.findByActiveTrue()
                .stream()
                .filter(queue -> queue.getDepartment().isActive())
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public Optional<QueueResponse> getQueueById(Long id) {

        return queueRepository.findById(id)
                .filter(Queue::isActive)
                .filter(queue -> queue.getDepartment().isActive())
                .map(this::convertToResponse);
    }

    @Transactional(readOnly = true)
    public List<QueueResponse> getQueuesByDepartment(Long departmentId) {

        return departmentRepository.findById(departmentId)
                .filter(Department::isActive)
                .map(department ->
                        queueRepository
                                .findByDepartmentDepartmentIdAndActiveTrue(departmentId)
                                .stream()
                                .map(this::convertToResponse)
                                .toList()
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Active department not found"
                ));
    }

    @Transactional
    public void deleteQueue(Long id) {

        Queue queue = queueRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Queue not found"
                ));

        if (!queue.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Queue is already inactive"
            );
        }

        queue.setActive(false);
        queueRepository.save(queue);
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
