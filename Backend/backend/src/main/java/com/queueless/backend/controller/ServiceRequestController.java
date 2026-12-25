
package com.queueless.backend.controller;

import com.queueless.backend.dto.CreateServiceRequest;
import com.queueless.backend.dto.ServiceRequestResponse;
import com.queueless.backend.entity.RequestStatus;
import com.queueless.backend.entity.User;
import com.queueless.backend.service.ServiceRequestService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requests")
public class ServiceRequestController {

    private final ServiceRequestService requestService;

    public ServiceRequestController(
            ServiceRequestService requestService
    ) {
        this.requestService = requestService;
    }

    private User getAuthenticatedUser(Authentication authentication) {

        if (authentication == null
                || !(authentication.getPrincipal() instanceof User user)) {

            throw new AuthenticationCredentialsNotFoundException(
                    "Authenticated user not found"
            );
        }

        if (!user.isActive()) {
            throw new AuthenticationCredentialsNotFoundException(
                    "User account is inactive"
            );
        }

        return user;
    }

    // CREATE SERVICE REQUEST
    @PostMapping
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ServiceRequestResponse> createRequest(
            @Valid @RequestBody CreateServiceRequest request,
            Authentication authentication
    ) {

        User user = getAuthenticatedUser(authentication);

        ServiceRequestResponse response =
                requestService.createRequest(
                        user.getCollegePin(),
                        request
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // GET MY REQUESTS
    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<ServiceRequestResponse>> getMyRequests(
            Authentication authentication
    ) {

        User user = getAuthenticatedUser(authentication);

        return ResponseEntity.ok(
                requestService.getStudentRequests(user.getCollegePin())
        );
    }

    // GET ALL REQUESTS - ADMIN
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ServiceRequestResponse>> getAllRequests() {

        return ResponseEntity.ok(
                requestService.getAllRequests()
        );
    }

    // GET DEPARTMENT REQUESTS - FACULTY / ADMIN
    @GetMapping("/department/{departmentId}")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public ResponseEntity<List<ServiceRequestResponse>> getDepartmentRequests(
            @PathVariable Long departmentId,
            Authentication authentication
    ) {

        User user = getAuthenticatedUser(authentication);

        if ("STAFF".equals(user.getRole())) {

            if (user.getDepartment() == null
                    || !user.getDepartment().getDepartmentId()
                    .equals(departmentId)) {

                throw new org.springframework.web.server.ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "You can only access requests from your department"
                );
            }
        }

        return ResponseEntity.ok(
                requestService.getDepartmentRequests(departmentId)
        );
    }

    // UPDATE REQUEST STATUS
    @PatchMapping("/{requestId}/status")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public ResponseEntity<ServiceRequestResponse> updateRequestStatus(
            @PathVariable Long requestId,
            @RequestParam RequestStatus status,
            Authentication authentication
    ) {

        User user = getAuthenticatedUser(authentication);

        return ResponseEntity.ok(
                requestService.updateStatus(
                        requestId,
                        status,
                        user
                )
        );
    }
}
