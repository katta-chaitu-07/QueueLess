package com.queueless.backend.dto;

import jakarta.validation.constraints.*;

public class RegisterUserRequest {



        @NotBlank(message = "College PIN is required")
        @Pattern(regexp = "\\d{10}", message = "College PIN must contain exactly 10 digits")
        private String collegePin;

        @NotBlank(message = "Full name is required")
        private String fullName;

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        private String email;

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[6-9]\\d{9}$",
                message = "Enter a valid 10-digit phone number")
        private String phoneNumber;

        @NotBlank(message = "Password is required")
        @Size(min = 8, message = "Password must contain at least 8 characters")
        private String password;

        // Generate getters and setters

    public String getCollegePin() {
        return collegePin;
    }

    public void setCollegePin(String collegePin) {
        this.collegePin = collegePin;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}