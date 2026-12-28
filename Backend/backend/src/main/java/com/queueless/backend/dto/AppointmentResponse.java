
package com.queueless.backend.dto;

import com.queueless.backend.entity.AppointmentStatus;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;

public class AppointmentResponse {

    private Long appointmentId;
    private String studentCollegePin;
    private String studentName;
    private Long departmentId;
    private String departmentName;
    private String facultyPin;
    private String facultyName;
    private LocalDate appointmentDate;
    private LocalTime appointmentTime;
    private String reason;
    private AppointmentStatus status;
    private LocalDateTime createdAt;

    public AppointmentResponse(
            Long appointmentId,
            String studentCollegePin,
            String studentName,
            Long departmentId,
            String departmentName,
            String facultyPin,
            String facultyName,
            LocalDate appointmentDate,
            LocalTime appointmentTime,
            String reason,
            AppointmentStatus status,
            LocalDateTime createdAt) {

        this.appointmentId = appointmentId;
        this.studentCollegePin = studentCollegePin;
        this.studentName = studentName;
        this.departmentId = departmentId;
        this.departmentName = departmentName;
        this.facultyPin = facultyPin;
        this.facultyName = facultyName;
        this.appointmentDate = appointmentDate;
        this.appointmentTime = appointmentTime;
        this.reason = reason;
        this.status = status;
        this.createdAt = createdAt;
    }

    public Long getAppointmentId() {
        return appointmentId;
    }

    public String getStudentCollegePin() {
        return studentCollegePin;
    }

    public String getStudentName() {
        return studentName;
    }

    public Long getDepartmentId() {
        return departmentId;
    }

    public String getDepartmentName() {
        return departmentName;
    }

    public String getFacultyPin() {
        return facultyPin;
    }

    public String getFacultyName() {
        return facultyName;
    }

    public LocalDate getAppointmentDate() {
        return appointmentDate;
    }

    public LocalTime getAppointmentTime() {
        return appointmentTime;
    }

    public String getReason() {
        return reason;
    }

    public AppointmentStatus getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
