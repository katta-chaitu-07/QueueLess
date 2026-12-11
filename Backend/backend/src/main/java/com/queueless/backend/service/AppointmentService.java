
package com.queueless.backend.service;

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
import org.springframework.web.server.ResponseStatusException;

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

    // Create a new appointment
    public Appointment createAppointment(
            CreateAppointmentRequest request,
            String collegePin) {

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

        return appointmentRepository.save(appointment);
    }

    // Get all appointments of a student
    public List<Appointment> getStudentAppointments(String collegePin) {

        return appointmentRepository
                .findByStudentCollegePin(collegePin);
    }

    // Get appointments by department
    public List<Appointment> getDepartmentAppointments(
            Long departmentId) {

        return appointmentRepository
                .findByDepartmentDepartmentId(departmentId);
    }

    // Update appointment status
    public Appointment updateAppointmentStatus(
            Long appointmentId,
            AppointmentStatus status) {

        Appointment appointment = appointmentRepository
                .findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Appointment not found"
                ));

        appointment.setStatus(status);

        return appointmentRepository.save(appointment);
    }

    // Cancel appointment
    public Appointment cancelAppointment(
            Long appointmentId,
            String collegePin) {

        Appointment appointment = appointmentRepository
                .findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Appointment not found"
                ));

        if (!appointment.getStudent().getCollegePin()
                .equals(collegePin)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot cancel another student's appointment"
            );
        }

        if (appointment.getStatus() == AppointmentStatus.COMPLETED ||
                appointment.getStatus() == AppointmentStatus.CANCELLED) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This appointment cannot be cancelled"
            );
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);

        return appointmentRepository.save(appointment);
    }
}
