package com.queueless.backend.dto;

import java.time.LocalDateTime;

public class UserResponse {

    private String collegePin;
    private String fullName;
    private String email;
    private String phone;
    private String role;
    private LocalDateTime createdAt;

    public UserResponse() {
    }

    public UserResponse(String collegePin,
                        String fullName,
                        String email,
                        String phone,
                        String role,
                        LocalDateTime createdAt) {

        this.collegePin = collegePin;
        this.fullName = fullName;
        this.email = email;
        this.phone = phone;
        this.role = role;
        this.createdAt = createdAt;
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

    public String getRole() {
        return role;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}