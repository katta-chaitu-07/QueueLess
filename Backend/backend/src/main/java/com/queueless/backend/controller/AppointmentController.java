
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

    public AppointmentController(
            AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    private String getCollegePin(Authentication authentication) {

        if (authentication == null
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

    // GET MY APPOINTMENTS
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

    // GET ALL DEPARTMENT APPOINTMENTS
    @GetMapping("/department/{departmentId}")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public ResponseEntity<List<AppointmentResponse>> getDepartmentAppointments(
            @PathVariable Long departmentId) {

        return ResponseEntity.ok(
                appointmentService.getDepartmentAppointments(departmentId)
        );
    }

    // GET DEPARTMENT APPOINTMENTS BY STATUS
    @GetMapping("/department/{departmentId}/status")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public ResponseEntity<List<AppointmentResponse>> getAppointmentsByStatus(
            @PathVariable Long departmentId,
            @RequestParam AppointmentStatus status) {

        return ResponseEntity.ok(
                appointmentService.getDepartmentAppointmentsByStatus(
                        departmentId,
                        status
                )
        );
    }

    // APPROVE, REJECT OR COMPLETE APPOINTMENT
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public ResponseEntity<AppointmentResponse> updateAppointmentStatus(
            @PathVariable Long id,
            @RequestParam AppointmentStatus status) {

        return ResponseEntity.ok(
                appointmentService.updateAppointmentStatus(id, status)
        );
    }

    // CANCEL APPOINTMENT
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
