package com.queueless.backend.dto;

public class RegisterUserRequest {

    private String collegePin;
    private String fullName;
    private String email;
    private String phoneNumber;
    private String password;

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