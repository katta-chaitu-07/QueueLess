
package com.queueless.backend.dto;

public class StudentResponse {

    private String collegePin;
    private String fullName;
    private String email;
    private String phone;
    private boolean active;

    public StudentResponse(
            String collegePin,
            String fullName,
            String email,
            String phone,
            boolean active
    ) {
        this.collegePin = collegePin;
        this.fullName = fullName;
        this.email = email;
        this.phone = phone;
        this.active = active;
    }

    public String getCollegePin() {
        return collegePin;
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

    public boolean isActive() {
        return active;
    }
}
