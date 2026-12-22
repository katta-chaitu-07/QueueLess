
package com.queueless.backend.service;

import com.queueless.backend.dto.LoginRequest;
import com.queueless.backend.dto.RegisterUserRequest;
import com.queueless.backend.entity.User;
import com.queueless.backend.repository.UserRepository;
import com.queueless.backend.security.JwtService;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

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

    // STUDENT REGISTRATION
    public String register(RegisterUserRequest request) {

        if (userRepository.existsByCollegePin(request.getCollegePin())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "College PIN already registered"
            );
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already registered"
            );
        }

        if (request.getPhoneNumber() != null
                && !request.getPhoneNumber().isBlank()
                && userRepository.existsByPhone(request.getPhoneNumber())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Phone number already registered"
            );
        }

        User user = new User();

        user.setCollegePin(request.getCollegePin());
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhoneNumber());

        user.setPasswordHash(
                passwordEncoder.encode(request.getPassword())
        );

        // Public registration always creates STUDENT
        user.setRole("STUDENT");

        userRepository.save(user);

        return "Student registered successfully";
    }

    // USER LOGIN
    // Supports email, phone number and college PIN / faculty ID / admin ID
    public Map<String, Object> login(LoginRequest request) {

        String identifier = request.getIdentifier();

        User user = userRepository
                .findByEmail(identifier)
                .or(() -> userRepository.findByPhone(identifier))
                .or(() -> userRepository.findByCollegePin(identifier))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Invalid credentials"
                ));

        // Verify password
        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPasswordHash())) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid credentials"
            );
        }

        // Generate JWT using College PIN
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
