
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
import java.util.Objects;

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

        if (request == null || collegePin == null || collegePin.isBlank()) {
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

        if (request.getFacultyPin() == null
                || request.getFacultyPin().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Faculty PIN is required"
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

        LocalDateTime appointmentDateTime = LocalDateTime.of(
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

        // FIND SELECTED FACULTY
        User faculty = userRepository.findById(
                request.getFacultyPin().trim()
        ).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Selected faculty member not found"
        ));

        // VERIFY FACULTY ROLE
        if (!"STAFF".equals(faculty.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Selected user is not a faculty member"
            );
        }

        // VERIFY FACULTY DEPARTMENT
        if (faculty.getDepartment() == null
                || !Objects.equals(
                faculty.getDepartment().getDepartmentId(),
                department.getDepartmentId())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Selected faculty does not belong to this department"
            );
        }

        // CHECK DUPLICATE ACTIVE APPOINTMENT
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

        // CREATE APPOINTMENT
        Appointment appointment = new Appointment();

        appointment.setStudent(student);
        appointment.setDepartment(department);
        appointment.setFaculty(faculty);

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

    // GET APPOINTMENTS ASSIGNED TO A FACULTY MEMBER
    @Transactional(readOnly = true)
    public List<AppointmentResponse> getFacultyAppointments(
            Long departmentId,
            String facultyPin) {

        validateFacultyDepartment(departmentId, facultyPin);

        return appointmentRepository
                .findByFaculty_CollegePinOrderByAppointmentDateAscAppointmentTimeAsc(
                        facultyPin
                )
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // GET FACULTY APPOINTMENTS BY STATUS
    @Transactional(readOnly = true)
    public List<AppointmentResponse> getFacultyAppointmentsByStatus(
            Long departmentId,
            AppointmentStatus status,
            String facultyPin) {

        if (status == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Appointment status is required"
            );
        }

        validateFacultyDepartment(departmentId, facultyPin);

        return appointmentRepository
                .findByFaculty_CollegePinAndStatusOrderByAppointmentDateAscAppointmentTimeAsc(
                        facultyPin,
                        status
                )
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // VALIDATE FACULTY AND DEPARTMENT
    private void validateFacultyDepartment(
            Long departmentId,
            String facultyPin) {

        if (departmentId == null || departmentId <= 0
                || facultyPin == null || facultyPin.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Valid department ID and faculty identity are required"
            );
        }

        Department department = departmentRepository
                .findById(departmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Department not found"
                ));

        User faculty = userRepository.findById(facultyPin)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Faculty member not found"
                ));

        if (!"STAFF".equals(faculty.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only faculty members can access faculty appointments"
            );
        }

        if (faculty.getDepartment() == null
                || !Objects.equals(
                faculty.getDepartment().getDepartmentId(),
                department.getDepartmentId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You do not belong to this department"
            );
        }
    }

    // APPROVE, REJECT OR COMPLETE APPOINTMENT
    @Transactional
    public AppointmentResponse updateAppointmentStatus(
            Long appointmentId,
            AppointmentStatus newStatus,
            String facultyPin) {

        if (appointmentId == null
                || newStatus == null
                || facultyPin == null
                || facultyPin.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Appointment ID, status and faculty identity are required"
            );
        }

        Appointment appointment = appointmentRepository
                .findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Appointment not found"
                ));

        // VERIFY APPOINTMENT OWNERSHIP
        if (appointment.getFaculty() == null
                || !facultyPin.equals(
                appointment.getFaculty().getCollegePin())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot update an appointment assigned to another faculty member"
            );
        }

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

        // NOTIFY STUDENT
        if (newStatus == AppointmentStatus.CONFIRMED) {

            notificationService.createNotification(
                    savedAppointment.getStudent().getCollegePin(),
                    "Appointment Confirmed",
                    "Your appointment with "
                            + savedAppointment.getFaculty().getFullName()
                            + " from "
                            + savedAppointment.getDepartment().getDepartmentName()
                            + " has been confirmed.",
                    "APPOINTMENT"
            );

        } else if (newStatus == AppointmentStatus.REJECTED) {

            notificationService.createNotification(
                    savedAppointment.getStudent().getCollegePin(),
                    "Appointment Rejected",
                    "Your appointment with "
                            + savedAppointment.getFaculty().getFullName()
                            + " from "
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

    // CONVERT ENTITY TO RESPONSE DTO
    private AppointmentResponse convertToResponse(
            Appointment appointment) {

        User faculty = appointment.getFaculty();

        return new AppointmentResponse(
                appointment.getAppointmentId(),
                appointment.getStudent().getCollegePin(),
                appointment.getStudent().getFullName(),
                appointment.getDepartment().getDepartmentId(),
                appointment.getDepartment().getDepartmentName(),
                faculty != null ? faculty.getCollegePin() : null,
                faculty != null ? faculty.getFullName() : null,
                appointment.getAppointmentDate(),
                appointment.getAppointmentTime(),
                appointment.getReason(),
                appointment.getStatus(),
                appointment.getCreatedAt()
        );
    }
}
