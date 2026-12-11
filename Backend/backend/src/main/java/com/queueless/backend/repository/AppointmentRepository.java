
package com.queueless.backend.repository;

import com.queueless.backend.entity.Appointment;
import com.queueless.backend.entity.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AppointmentRepository
        extends JpaRepository<Appointment, Long> {

    // Find appointments booked by a student
    List<Appointment> findByStudentCollegePin(String collegePin);

    // Find appointments belonging to a department
    List<Appointment> findByDepartmentDepartmentId(Long departmentId);

    // Find appointments by status
    List<Appointment> findByStatus(AppointmentStatus status);

    // Find appointments by student and status
    List<Appointment> findByStudentCollegePinAndStatus(
            String collegePin,
            AppointmentStatus status
    );
}
