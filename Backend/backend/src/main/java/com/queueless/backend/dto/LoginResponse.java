
package com.queueless.backend.dto;

public class LoginResponse {

    private String collegePin;
    private String fullName;
    private String email;
    private String role;
    private String message;
    private String token;

    public LoginResponse() {
    }

    public LoginResponse(
            String collegePin,
            String fullName,
            String email,
            String role,
            String message,
            String token) {

        this.collegePin = collegePin;
        this.fullName = fullName;
        this.email = email;
        this.role = role;
        this.message = message;
        this.token = token;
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

    public String getRole() {
        return role;
    }

    public String getMessage() {
        return message;
    }

    public String getToken() {
        return token;
    }
}
