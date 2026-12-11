
package com.queueless.backend.controller;

import com.queueless.backend.dto.RegisterUserRequest;
import com.queueless.backend.dto.UserResponse;
import com.queueless.backend.dto.LoginRequest;
import com.queueless.backend.dto.LoginResponse;

import com.queueless.backend.entity.User;
import com.queueless.backend.service.UserService;

import org.springframework.security.core.Authentication;
import java.util.Map;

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

    // USER REGISTRATION API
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

    // USER LOGIN API
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> loginUser(
            @Valid @RequestBody LoginRequest request) {

        // 1. Authenticate user
        User user = userService.loginUser(request);

        // 2. Generate JWT token
        String token = userService.generateToken(user);

        // 3. Create login response containing JWT
        LoginResponse response = new LoginResponse(
                user.getCollegePin(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                "Login successful",
                token
        );

        // 4. Return HTTP 200 OK
        return ResponseEntity.ok(response);
    }



    // GET CURRENT LOGGED-IN USER (PROTECTED API)
    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getCurrentUser(
            Authentication authentication) {

        User user = (User) authentication.getPrincipal();

        Map<String, Object> response = Map.of(
                "collegePin", user.getCollegePin(),
                "fullName", user.getFullName(),
                "email", user.getEmail(),
                "phone", user.getPhone(),
                "role", user.getRole()
        );

        return ResponseEntity.ok(response);
    }

}
