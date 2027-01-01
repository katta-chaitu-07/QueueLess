
package com.queueless.backend.service;

import com.queueless.backend.dto.RegisterUserRequest;
import com.queueless.backend.dto.LoginRequest;
import com.queueless.backend.entity.User;
import com.queueless.backend.repository.UserRepository;
import com.queueless.backend.security.JwtService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    private static final String DEFAULT_ROLE = "STUDENT";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // USER REGISTRATION
    @Transactional
    public User registerUser(RegisterUserRequest request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Registration request cannot be null"
            );
        }

        if (userRepository.existsByCollegePin(request.getCollegePin())) {
            throw new IllegalArgumentException(
                    "College PIN already registered"
            );
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException(
                    "Email already registered"
            );
        }

        String phone = request.getPhoneNumber();

        if (phone != null && !phone.isBlank()
                && userRepository.findByPhone(phone).isPresent()) {

            throw new IllegalArgumentException(
                    "Phone number already registered"
            );
        }

        User user = new User();

        user.setCollegePin(request.getCollegePin());
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPhone(phone);
        user.setRole(DEFAULT_ROLE);

        user.setPasswordHash(
                passwordEncoder.encode(request.getPassword())
        );

        return userRepository.save(user);
    }

    // USER LOGIN
    @Transactional(readOnly = true)
    public User loginUser(LoginRequest request) {

        if (request == null
                || request.getIdentifier() == null
                || request.getPassword() == null) {

            throw new IllegalArgumentException(
                    "Invalid credentials"
            );
        }

        String identifier = request.getIdentifier().trim();

        if (identifier.isBlank()) {
            throw new IllegalArgumentException(
                    "Invalid credentials"
            );
        }

        Optional<User> optionalUser;

        if (identifier.contains("@")) {

            optionalUser = userRepository.findByEmail(identifier);

        } else if (identifier.matches("\\d{10}")) {

            optionalUser = userRepository.findByCollegePin(identifier);

            if (optionalUser.isEmpty()) {
                optionalUser = userRepository.findByPhone(identifier);
            }

        } else {

            optionalUser = userRepository.findByPhone(identifier);
        }

        User user = optionalUser.orElseThrow(() ->
                new IllegalArgumentException(
                        "Invalid credentials"
                )
        );

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPasswordHash())) {

            throw new IllegalArgumentException(
                    "Invalid credentials"
            );
        }

        return user;
    }

    // GET FACULTY MEMBERS BY DEPARTMENT
    @Transactional(readOnly = true)
    public List<User> getFacultyByDepartment(Long departmentId) {

        if (departmentId == null || departmentId <= 0) {
            throw new IllegalArgumentException(
                    "Valid department ID is required"
            );
        }

        return userRepository.findByDepartmentDepartmentIdAndRole(
                departmentId,
                "STAFF"
        );
    }

    // GENERATE JWT TOKEN
    public String generateToken(User user) {

        if (user == null) {
            throw new IllegalArgumentException(
                    "User cannot be null"
            );
        }

        return jwtService.generateToken(
                user.getCollegePin()
        );
    }
}
