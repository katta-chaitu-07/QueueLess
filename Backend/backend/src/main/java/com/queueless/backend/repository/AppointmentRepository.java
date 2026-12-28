package com.queueless.backend.repository;

import com.queueless.backend.entity.Appointment;
import com.queueless.backend.entity.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface AppointmentRepository
        extends JpaRepository<Appointment, Long> {

    // Student appointments
    List<Appointment> findByStudent_CollegePinOrderByCreatedAtDesc(
            String collegePin
    );

    // Department appointments
    List<Appointment>
    findByDepartment_DepartmentIdOrderByAppointmentDateAscAppointmentTimeAsc(
            Long departmentId
    );

    // Faculty-specific appointments
    List<Appointment>
    findByFaculty_CollegePinOrderByAppointmentDateAscAppointmentTimeAsc(
            String facultyPin
    );

    // Faculty-specific appointments filtered by status
    List<Appointment>
    findByFaculty_CollegePinAndStatusOrderByAppointmentDateAscAppointmentTimeAsc(
            String facultyPin,
            AppointmentStatus status
    );

    // Appointments by status
    List<Appointment>
    findByStatusOrderByAppointmentDateAscAppointmentTimeAsc(
            AppointmentStatus status
    );

    // Department appointments filtered by status
    List<Appointment>
    findByDepartment_DepartmentIdAndStatusOrderByAppointmentDateAscAppointmentTimeAsc(
            Long departmentId,
            AppointmentStatus status
    );

    // Check duplicate active appointments
    boolean existsByStudent_CollegePinAndDepartment_DepartmentIdAndAppointmentDateAndAppointmentTimeAndStatusNotIn(
            String collegePin,
            Long departmentId,
            LocalDate appointmentDate,
            LocalTime appointmentTime,
            List<AppointmentStatus> excludedStatuses
    );
}