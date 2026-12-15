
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

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            DepartmentRepository departmentRepository,
            UserRepository userRepository) {

        this.appointmentRepository = appointmentRepository;
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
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
                    "A valid department ID is required"
            );
        }

        if (request.getAppointmentDate() == null
                || request.getAppointmentTime() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Appointment date and time are required"
            );
        }

        LocalDate today = LocalDate.now();

        if (request.getAppointmentDate().isBefore(today)
                || (request.getAppointmentDate().equals(today)
                && request.getAppointmentTime().isBefore(LocalTime.now()))) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Appointment date and time cannot be in the past"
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

        Appointment appointment = new Appointment();

        appointment.setStudent(student);
        appointment.setDepartment(department);
        appointment.setAppointmentDate(request.getAppointmentDate());
        appointment.setAppointmentTime(request.getAppointmentTime());
        appointment.setReason(request.getReason());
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
                .findByStudentCollegePin(collegePin)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // GET APPOINTMENTS BY DEPARTMENT
    @Transactional(readOnly = true)
    public List<AppointmentResponse> getDepartmentAppointments(
            Long departmentId) {

        if (departmentId == null || departmentId <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A valid department ID is required"
            );
        }

        if (!departmentRepository.existsById(departmentId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Department not found"
            );
        }

        return appointmentRepository
                .findByDepartmentDepartmentId(departmentId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // UPDATE APPOINTMENT STATUS
    @Transactional
    public AppointmentResponse updateAppointmentStatus(
            Long appointmentId,
            AppointmentStatus status) {

        if (appointmentId == null || status == null) {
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

        if (appointment.getStatus() == AppointmentStatus.COMPLETED
                || appointment.getStatus() == AppointmentStatus.CANCELLED) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Completed or cancelled appointments cannot be updated"
            );
        }

        appointment.setStatus(status);

        return convertToResponse(
                appointmentRepository.save(appointment)
        );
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
                || appointment.getStatus() == AppointmentStatus.CANCELLED) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This appointment cannot be cancelled"
            );
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);

        return convertToResponse(
                appointmentRepository.save(appointment)
        );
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
