
package com.queueless.backend.controller;

import com.queueless.backend.dto.AppointmentResponse;
import com.queueless.backend.dto.CreateAppointmentRequest;
import com.queueless.backend.entity.AppointmentStatus;
import com.queueless.backend.entity.User;
import com.queueless.backend.service.AppointmentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    // GET AUTHENTICATED USER COLLEGE PIN
    private String getCollegePin(Authentication authentication) {

        if (authentication == null
                || authentication.getPrincipal() == null
                || !(authentication.getPrincipal() instanceof User user)) {

            throw new AuthenticationCredentialsNotFoundException(
                    "Authenticated user not found"
            );
        }

        return user.getCollegePin();
    }

    // CREATE APPOINTMENT
    @PostMapping
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<AppointmentResponse> createAppointment(
            @Valid @RequestBody CreateAppointmentRequest request,
            Authentication authentication) {

        AppointmentResponse response =
                appointmentService.createAppointment(
                        request,
                        getCollegePin(authentication)
                );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // GET STUDENT APPOINTMENTS
    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<AppointmentResponse>> getMyAppointments(
            Authentication authentication) {

        return ResponseEntity.ok(
                appointmentService.getStudentAppointments(
                        getCollegePin(authentication)
                )
        );
    }

    // GET APPOINTMENTS ASSIGNED TO LOGGED-IN FACULTY
    @GetMapping("/department/{departmentId}")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<List<AppointmentResponse>> getDepartmentAppointments(
            @PathVariable Long departmentId,
            Authentication authentication) {

        return ResponseEntity.ok(
                appointmentService.getFacultyAppointments(
                        departmentId,
                        getCollegePin(authentication)
                )
        );
    }

    // GET LOGGED-IN FACULTY APPOINTMENTS BY STATUS
    @GetMapping("/department/{departmentId}/status")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<List<AppointmentResponse>> getAppointmentsByStatus(
            @PathVariable Long departmentId,
            @RequestParam AppointmentStatus status,
            Authentication authentication) {

        return ResponseEntity.ok(
                appointmentService.getFacultyAppointmentsByStatus(
                        departmentId,
                        status,
                        getCollegePin(authentication)
                )
        );
    }

    // APPROVE, REJECT OR COMPLETE ASSIGNED APPOINTMENT
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<AppointmentResponse> updateAppointmentStatus(
            @PathVariable Long id,
            @RequestParam AppointmentStatus status,
            Authentication authentication) {

        return ResponseEntity.ok(
                appointmentService.updateAppointmentStatus(
                        id,
                        status,
                        getCollegePin(authentication)
                )
        );
    }

    // CANCEL STUDENT APPOINTMENT
    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<AppointmentResponse> cancelAppointment(
            @PathVariable Long id,
            Authentication authentication) {

        return ResponseEntity.ok(
                appointmentService.cancelAppointment(
                        id,
                        getCollegePin(authentication)
                )
        );
    }
}
