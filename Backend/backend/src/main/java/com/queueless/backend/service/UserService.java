
package com.queueless.backend.service;

import com.queueless.backend.dto.RegisterUserRequest;
import com.queueless.backend.dto.LoginRequest;
import com.queueless.backend.entity.User;
import com.queueless.backend.repository.UserRepository;
import com.queueless.backend.security.JwtService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

        // Check duplicate College PIN
        if (userRepository.existsByCollegePin(request.getCollegePin())) {
            throw new IllegalArgumentException(
                    "College PIN already registered"
            );
        }

        // Check duplicate Email
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException(
                    "Email already registered"
            );
        }

        // Check duplicate Phone
        String phone = request.getPhoneNumber();

        if (phone != null && !phone.isBlank()
                && userRepository.findByPhone(phone).isPresent()) {

            throw new IllegalArgumentException(
                    "Phone number already registered"
            );
        }

        // Create User
        User user = new User();

        user.setCollegePin(request.getCollegePin());
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPhone(phone);

        // Public registration must never assign privileged roles.
        user.setRole(DEFAULT_ROLE);

        // Hash password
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

        // Login using Email
        if (identifier.contains("@")) {

            optionalUser = userRepository.findByEmail(identifier);

        }
        // Login using College PIN or Phone
        else if (identifier.matches("\\d{10}")) {

            optionalUser = userRepository.findByCollegePin(identifier);

            if (optionalUser.isEmpty()) {
                optionalUser = userRepository.findByPhone(identifier);
            }

        }
        // Login using other phone formats
        else {

            optionalUser = userRepository.findByPhone(identifier);
        }

        User user = optionalUser.orElseThrow(() ->
                new IllegalArgumentException(
                        "Invalid credentials"
                )
        );

        // Verify password
        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPasswordHash())) {

            throw new IllegalArgumentException(
                    "Invalid credentials"
            );
        }

        return user;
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
