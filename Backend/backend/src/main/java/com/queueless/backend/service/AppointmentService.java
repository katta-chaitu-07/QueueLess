
package com.queueless.backend.service;

import com.queueless.backend.dto.AppointmentResponse;
import com.queueless.backend.dto.CreateAppointmentRequest;

import com.queueless.backend.entity.Appointment;
import com.queueless.backend.entity.AppointmentStatus;
import com.queueless.backend.entity.Department;
import com.queueless.backend.entity.User;

import com.queueless.backend.repository.AppointmentRepository;
import com.queueless.backend.repository.DepartmentRepository;
import com.queueless.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            DepartmentRepository departmentRepository,
            UserRepository userRepository,
            NotificationService notificationService) {

        this.appointmentRepository = appointmentRepository;
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    // CREATE APPOINTMENT
    @Transactional
    public AppointmentResponse createAppointment(
            CreateAppointmentRequest request,
            String collegePin) {

        if (request == null || collegePin == null
                || collegePin.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid appointment request"
            );
        }

        if (request.getDepartmentId() == null
                || request.getDepartmentId() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Valid department ID is required"
            );
        }

        if (request.getAppointmentDate() == null
                || request.getAppointmentTime() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Appointment date and time are required"
            );
        }

        if (request.getReason() == null
                || request.getReason().isBlank()
                || request.getReason().length() > 255) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Appointment reason must contain 1-255 characters"
            );
        }

        LocalDateTime appointmentDateTime =
                LocalDateTime.of(
                        request.getAppointmentDate(),
                        request.getAppointmentTime()
                );

        if (!appointmentDateTime.isAfter(LocalDateTime.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Appointment must be scheduled in the future"
            );
        }

        User student = userRepository.findById(collegePin)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Student not found"
                ));

        Department department = departmentRepository
                .findById(request.getDepartmentId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Department not found"
                ));

        boolean duplicate =
                appointmentRepository
                        .existsByStudent_CollegePinAndDepartment_DepartmentIdAndAppointmentDateAndAppointmentTimeAndStatusNotIn(
                                collegePin,
                                request.getDepartmentId(),
                                request.getAppointmentDate(),
                                request.getAppointmentTime(),
                                List.of(
                                        AppointmentStatus.CANCELLED,
                                        AppointmentStatus.REJECTED
                                )
                        );

        if (duplicate) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You already have an active appointment at this time"
            );
        }

        Appointment appointment = new Appointment();

        appointment.setStudent(student);
        appointment.setDepartment(department);
        appointment.setAppointmentDate(
                request.getAppointmentDate()
        );
        appointment.setAppointmentTime(
                request.getAppointmentTime()
        );
        appointment.setReason(request.getReason().trim());
        appointment.setStatus(AppointmentStatus.PENDING);

        return convertToResponse(
                appointmentRepository.save(appointment)
        );
    }

    // GET STUDENT APPOINTMENTS
    @Transactional(readOnly = true)
    public List<AppointmentResponse> getStudentAppointments(
            String collegePin) {

        if (collegePin == null || collegePin.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid student identity"
            );
        }

        if (!userRepository.existsById(collegePin)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Student not found"
            );
        }

        return appointmentRepository
                .findByStudent_CollegePinOrderByCreatedAtDesc(collegePin)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // GET DEPARTMENT APPOINTMENTS
    @Transactional(readOnly = true)
    public List<AppointmentResponse> getDepartmentAppointments(
            Long departmentId) {

        if (departmentId == null || departmentId <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Valid department ID is required"
            );
        }

        if (!departmentRepository.existsById(departmentId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Department not found"
            );
        }

        return appointmentRepository
                .findByDepartment_DepartmentIdOrderByAppointmentDateAscAppointmentTimeAsc(
                        departmentId
                )
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // GET DEPARTMENT APPOINTMENTS BY STATUS
    @Transactional(readOnly = true)
    public List<AppointmentResponse> getDepartmentAppointmentsByStatus(
            Long departmentId,
            AppointmentStatus status) {

        if (departmentId == null || departmentId <= 0 || status == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Valid department ID and status are required"
            );
        }

        if (!departmentRepository.existsById(departmentId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Department not found"
            );
        }

        return appointmentRepository
                .findByDepartment_DepartmentIdAndStatusOrderByAppointmentDateAscAppointmentTimeAsc(
                        departmentId,
                        status
                )
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // APPROVE, REJECT OR COMPLETE APPOINTMENT
    @Transactional
    public AppointmentResponse updateAppointmentStatus(
            Long appointmentId,
            AppointmentStatus newStatus) {

        if (appointmentId == null || newStatus == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Appointment ID and status are required"
            );
        }

        Appointment appointment = appointmentRepository
                .findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Appointment not found"
                ));

        AppointmentStatus currentStatus = appointment.getStatus();

        boolean validTransition =
                (currentStatus == AppointmentStatus.PENDING
                        && (newStatus == AppointmentStatus.CONFIRMED
                        || newStatus == AppointmentStatus.REJECTED))
                        ||
                        (currentStatus == AppointmentStatus.CONFIRMED
                                && newStatus == AppointmentStatus.COMPLETED);

        if (!validTransition) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid appointment status transition: "
                            + currentStatus + " -> " + newStatus
            );
        }

        appointment.setStatus(newStatus);

        Appointment savedAppointment =
                appointmentRepository.save(appointment);

        // Notify student when appointment is confirmed or rejected
        if (newStatus == AppointmentStatus.CONFIRMED) {

            notificationService.createNotification(
                    savedAppointment.getStudent().getCollegePin(),
                    "Appointment Confirmed",
                    "Your appointment with "
                            + savedAppointment.getDepartment().getDepartmentName()
                            + " has been confirmed.",
                    "APPOINTMENT"
            );

        } else if (newStatus == AppointmentStatus.REJECTED) {

            notificationService.createNotification(
                    savedAppointment.getStudent().getCollegePin(),
                    "Appointment Rejected",
                    "Your appointment with "
                            + savedAppointment.getDepartment().getDepartmentName()
                            + " has been rejected.",
                    "APPOINTMENT"
            );
        }

        return convertToResponse(savedAppointment);
    }

    // CANCEL APPOINTMENT
    @Transactional
    public AppointmentResponse cancelAppointment(
            Long appointmentId,
            String collegePin) {

        if (appointmentId == null
                || collegePin == null
                || collegePin.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Appointment ID and student identity are required"
            );
        }

        Appointment appointment = appointmentRepository
                .findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Appointment not found"
                ));

        if (appointment.getStudent() == null
                || !collegePin.equals(
                appointment.getStudent().getCollegePin())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot cancel another student's appointment"
            );
        }

        if (appointment.getStatus() == AppointmentStatus.COMPLETED
                || appointment.getStatus() == AppointmentStatus.CANCELLED
                || appointment.getStatus() == AppointmentStatus.REJECTED) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This appointment cannot be cancelled"
            );
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);

        Appointment savedAppointment =
                appointmentRepository.save(appointment);

        // Notify student about successful cancellation
        notificationService.createNotification(
                savedAppointment.getStudent().getCollegePin(),
                "Appointment Cancelled",
                "Your appointment with "
                        + savedAppointment.getDepartment().getDepartmentName()
                        + " has been cancelled successfully.",
                "APPOINTMENT"
        );

        return convertToResponse(savedAppointment);
    }

    // CONVERT ENTITY TO DTO
    private AppointmentResponse convertToResponse(
            Appointment appointment) {

        return new AppointmentResponse(
                appointment.getAppointmentId(),
                appointment.getStudent().getCollegePin(),
                appointment.getStudent().getFullName(),
                appointment.getDepartment().getDepartmentId(),
                appointment.getDepartment().getDepartmentName(),
                appointment.getAppointmentDate(),
                appointment.getAppointmentTime(),
                appointment.getReason(),
                appointment.getStatus(),
                appointment.getCreatedAt()
        );
    }
}
