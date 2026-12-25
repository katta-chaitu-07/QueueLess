
package com.queueless.backend.dto;

public class FacultyResponse {

    private String facultyId;
    private String fullName;
    private String email;
    private String phone;
    private Long departmentId;
    private String departmentName;
    private boolean active;

    public FacultyResponse(
            String facultyId,
            String fullName,
            String email,
            String phone,
            Long departmentId,
            String departmentName,
            boolean active
    ) {
        this.facultyId = facultyId;
        this.fullName = fullName;
        this.email = email;
        this.phone = phone;
        this.departmentId = departmentId;
        this.departmentName = departmentName;
        this.active = active;
    }

    public String getFacultyId() {
        return facultyId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public Long getDepartmentId() {
        return departmentId;
    }

    public String getDepartmentName() {
        return departmentName;
    }

    public boolean isActive() {
        return active;
    }
}
