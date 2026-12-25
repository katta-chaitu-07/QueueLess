
package com.queueless.backend.service;

import com.queueless.backend.dto.CreateServiceRequest;
import com.queueless.backend.dto.ServiceRequestResponse;
import com.queueless.backend.entity.*;
import com.queueless.backend.repository.DepartmentRepository;
import com.queueless.backend.repository.ServiceRequestRepository;
import com.queueless.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ServiceRequestService {

    private final ServiceRequestRepository requestRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;

    public ServiceRequestService(
            ServiceRequestRepository requestRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository
    ) {
        this.requestRepository = requestRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
    }

    @Transactional
    public ServiceRequestResponse createRequest(
            String studentPin,
            CreateServiceRequest request
    ) {
        User student = userRepository.findByCollegePin(studentPin)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Student not found"
                ));

        if (!"STUDENT".equals(student.getRole()) || !student.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only active students can submit requests"
            );
        }

        Department department = departmentRepository
                .findById(request.getDepartmentId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Department not found"
                ));

        if (!department.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Department is inactive"
            );
        }

        ServiceRequest serviceRequest = new ServiceRequest();
        serviceRequest.setStudent(student);
        serviceRequest.setDepartment(department);
        serviceRequest.setRequestTitle(request.getRequestTitle().trim());
        serviceRequest.setDescription(request.getDescription().trim());
        serviceRequest.setStatus(RequestStatus.PENDING);

        return convertToResponse(
                requestRepository.save(serviceRequest)
        );
    }

    @Transactional(readOnly = true)
    public List<ServiceRequestResponse> getStudentRequests(String studentPin) {
        return requestRepository.findByStudentCollegePin(studentPin)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ServiceRequestResponse> getAllRequests() {
        return requestRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ServiceRequestResponse> getDepartmentRequests(Long departmentId) {
        return requestRepository.findByDepartmentDepartmentId(departmentId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional
    public ServiceRequestResponse updateStatus(
            Long requestId,
            RequestStatus newStatus,
            User authenticatedUser
    ) {
        ServiceRequest serviceRequest = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Service request not found"
                ));

        if (!authenticatedUser.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Inactive users cannot update requests"
            );
        }

        if ("STAFF".equals(authenticatedUser.getRole())) {
            if (authenticatedUser.getDepartment() == null
                    || !authenticatedUser.getDepartment().getDepartmentId()
                    .equals(serviceRequest.getDepartment().getDepartmentId())) {

                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "You can only update requests from your department"
                );
            }
        } else if (!"ADMIN".equals(authenticatedUser.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not authorized to update requests"
            );
        }

        RequestStatus currentStatus = serviceRequest.getStatus();

        boolean validTransition = switch (currentStatus) {
            case PENDING ->
                    newStatus == RequestStatus.APPROVED
                            || newStatus == RequestStatus.REJECTED;
            case APPROVED ->
                    newStatus == RequestStatus.COMPLETED;
            case REJECTED, COMPLETED -> false;
        };

        if (!validTransition) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid request status transition: "
                            + currentStatus + " -> " + newStatus
            );
        }

        serviceRequest.setStatus(newStatus);

        return convertToResponse(
                requestRepository.save(serviceRequest)
        );
    }

    private ServiceRequestResponse convertToResponse(
            ServiceRequest request
    ) {
        return new ServiceRequestResponse(
                request.getRequestId(),
                request.getStudent().getCollegePin(),
                request.getStudent().getFullName(),
                request.getDepartment().getDepartmentId(),
                request.getDepartment().getDepartmentName(),
                request.getRequestTitle(),
                request.getDescription(),
                request.getStatus(),
                request.getCreatedAt()
        );
    }
}
