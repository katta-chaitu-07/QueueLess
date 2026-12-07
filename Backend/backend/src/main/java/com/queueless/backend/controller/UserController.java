package com.queueless.backend.controller;

import com.queueless.backend.dto.RegisterUserRequest;
import com.queueless.backend.dto.UserResponse;
import com.queueless.backend.entity.User;
import com.queueless.backend.service.UserService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    // Constructor Dependency Injection
    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Student Registration API
    @PostMapping("/register")
    public ResponseEntity<UserResponse> registerUser(
            @Valid @RequestBody RegisterUserRequest request) {

        // Register user
        User user = userService.registerUser(request);

        // Convert Entity into Response DTO
        UserResponse response = new UserResponse(
                user.getCollegePin(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getCreatedAt()
        );

        // Return HTTP 201 Created
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }
}