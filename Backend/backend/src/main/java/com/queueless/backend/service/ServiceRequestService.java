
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
    private final NotificationService notificationService;

    public ServiceRequestService(
            ServiceRequestRepository requestRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            NotificationService notificationService
    ) {
        this.requestRepository = requestRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.notificationService = notificationService;
    }

    // CREATE SERVICE REQUEST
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

    // GET STUDENT REQUESTS
    @Transactional(readOnly = true)
    public List<ServiceRequestResponse> getStudentRequests(String studentPin) {
        return requestRepository.findByStudentCollegePin(studentPin)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // GET ALL REQUESTS
    @Transactional(readOnly = true)
    public List<ServiceRequestResponse> getAllRequests() {
        return requestRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // GET DEPARTMENT REQUESTS
    @Transactional(readOnly = true)
    public List<ServiceRequestResponse> getDepartmentRequests(
            Long departmentId
    ) {
        return requestRepository.findByDepartmentDepartmentId(departmentId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // UPDATE REQUEST STATUS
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
                    HttpStatus.FORBIDDEN,
                    "Inactive users cannot update requests"
            );
        }

        // STAFF can update requests only from their department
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

        // Validate status transition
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

        // Update and save status
        serviceRequest.setStatus(newStatus);

        ServiceRequest savedRequest =
                requestRepository.save(serviceRequest);

        // Notify student about status changes
        String studentPin =
                savedRequest.getStudent().getCollegePin();

        String requestTitle =
                savedRequest.getRequestTitle();

        String notificationTitle;
        String notificationMessage;

        switch (newStatus) {

            case APPROVED -> {
                notificationTitle = "Request Approved";
                notificationMessage =
                        "Your service request '" + requestTitle
                                + "' has been approved.";
            }

            case REJECTED -> {
                notificationTitle = "Request Rejected";
                notificationMessage =
                        "Your service request '" + requestTitle
                                + "' has been rejected.";
            }

            case COMPLETED -> {
                notificationTitle = "Request Completed";
                notificationMessage =
                        "Your service request '" + requestTitle
                                + "' has been completed.";
            }

            default -> {
                notificationTitle = null;
                notificationMessage = null;
            }
        }

        if (notificationTitle != null) {
            notificationService.createNotification(
                    studentPin,
                    notificationTitle,
                    notificationMessage,
                    "SERVICE_REQUEST"
            );
        }

        return convertToResponse(savedRequest);
    }

    // CONVERT ENTITY TO DTO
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
