
package com.queueless.backend.repository;

import com.queueless.backend.entity.Appointment;
import com.queueless.backend.entity.AppointmentStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface AppointmentRepository
        extends JpaRepository<Appointment, Long> {

    List<Appointment> findByStudentCollegePin(
            String collegePin
    );

    List<Appointment> findByDepartmentDepartmentId(
            Long departmentId
    );

    List<Appointment> findByStatus(
            AppointmentStatus status
    );

    List<Appointment> findByStudentCollegePinAndStatus(
            String collegePin,
            AppointmentStatus status
    );

    boolean existsByStudentCollegePinAndDepartmentDepartmentIdAndAppointmentDateAndAppointmentTimeAndStatusNot(
            String collegePin,
            Long departmentId,
            LocalDate appointmentDate,
            LocalTime appointmentTime,
            AppointmentStatus status
    );
}
