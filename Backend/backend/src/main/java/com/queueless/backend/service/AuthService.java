
package com.queueless.backend.service;

import com.queueless.backend.dto.LoginRequest;
import com.queueless.backend.dto.RegisterUserRequest;
import com.queueless.backend.entity.User;
import com.queueless.backend.repository.UserRepository;
import com.queueless.backend.security.JwtService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // USER REGISTRATION
    @Transactional
    public String register(RegisterUserRequest request) {

        String email = request.getEmail().trim().toLowerCase();
        String collegePin = request.getCollegePin().trim();

        String phone = request.getPhoneNumber();

        if (phone != null && phone.isBlank()) {
            phone = null;
        } else if (phone != null) {
            phone = phone.trim();
        }

        if (userRepository.existsByCollegePin(collegePin)) {
            throw new IllegalArgumentException(
                    "College PIN already registered");
        }

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "Email already registered");
        }

        if (phone != null && userRepository.existsByPhone(phone)) {
            throw new IllegalArgumentException(
                    "Phone number already registered");
        }

        User user = new User();

        user.setCollegePin(collegePin);
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPhone(phone);
        user.setPasswordHash(
                passwordEncoder.encode(request.getPassword())
        );
        user.setRole("STUDENT");

        userRepository.save(user);

        return "User registered successfully";
    }

    // USER LOGIN
    public Map<String, Object> login(LoginRequest request) {

        String identifier = request.getIdentifier().trim();

        User user;

        if (identifier.contains("@")) {

            user = userRepository.findByEmail(
                    identifier.toLowerCase()
            ).orElseThrow(() ->
                    new IllegalArgumentException("Invalid credentials"));

        } else {

            user = userRepository.findByCollegePin(identifier)
                    .or(() -> userRepository.findByPhone(identifier))
                    .orElseThrow(() ->
                            new IllegalArgumentException("Invalid credentials"));
        }

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPasswordHash())) {

            throw new IllegalArgumentException("Invalid credentials");
        }

        String token = jwtService.generateToken(user.getCollegePin());

        Map<String, Object> response = new HashMap<>();

        response.put("message", "Login successful");
        response.put("token", token);
        response.put("collegePin", user.getCollegePin());
        response.put("fullName", user.getFullName());
        response.put("role", user.getRole());

        return response;
    }
}
