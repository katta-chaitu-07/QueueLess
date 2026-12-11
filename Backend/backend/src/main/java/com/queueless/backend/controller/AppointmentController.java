
package com.queueless.backend.controller;

import com.queueless.backend.dto.CreateAppointmentRequest;
import com.queueless.backend.entity.Appointment;
import com.queueless.backend.entity.AppointmentStatus;
import com.queueless.backend.service.AppointmentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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

    // Create appointment
    @PostMapping
    public ResponseEntity<Appointment> createAppointment(
            @Valid @RequestBody CreateAppointmentRequest request,
            Authentication authentication) {

        String collegePin = authentication.getName();

        Appointment appointment =
                appointmentService.createAppointment(
                        request, collegePin);

        return new ResponseEntity<>(
                appointment, HttpStatus.CREATED);
    }

    // Get logged-in student's appointments
    @GetMapping("/my")
    public ResponseEntity<List<Appointment>> getMyAppointments(
            Authentication authentication) {

        String collegePin = authentication.getName();

        return ResponseEntity.ok(
                appointmentService.getStudentAppointments(collegePin));
    }

    // Get department appointments
    @GetMapping("/department/{departmentId}")
    public ResponseEntity<List<Appointment>> getDepartmentAppointments(
            @PathVariable Long departmentId) {

        return ResponseEntity.ok(
                appointmentService.getDepartmentAppointments(departmentId));
    }

    // Update appointment status
    @PatchMapping("/{id}/status")
    public ResponseEntity<Appointment> updateAppointmentStatus(
            @PathVariable Long id,
            @RequestParam AppointmentStatus status) {

        return ResponseEntity.ok(
                appointmentService.updateAppointmentStatus(id, status));
    }

    // Cancel appointment
    @PatchMapping("/{id}/cancel")
    public ResponseEntity<Appointment> cancelAppointment(
            @PathVariable Long id,
            Authentication authentication) {

        String collegePin = authentication.getName();

        return ResponseEntity.ok(
                appointmentService.cancelAppointment(id, collegePin));
    }
}
