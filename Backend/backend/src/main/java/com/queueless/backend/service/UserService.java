
package com.queueless.backend.service;

import com.queueless.backend.dto.RegisterUserRequest;
import com.queueless.backend.dto.LoginRequest;
import com.queueless.backend.entity.User;
import com.queueless.backend.repository.UserRepository;
import com.queueless.backend.security.JwtService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    // Constructor Dependency Injection
    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // USER REGISTRATION
    public User registerUser(RegisterUserRequest request) {

        // 1. Check duplicate College PIN
        if (userRepository.existsByCollegePin(request.getCollegePin())) {
            throw new IllegalArgumentException(
                    "College PIN already registered"
            );
        }

        // 2. Check duplicate Email
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException(
                    "Email already registered"
            );
        }

        // 3. Check duplicate Phone
        if (request.getPhoneNumber() != null
                && !request.getPhoneNumber().isBlank()
                && userRepository.findByPhone(
                request.getPhoneNumber()
        ).isPresent()) {

            throw new IllegalArgumentException(
                    "Phone number already registered"
            );
        }

        // 4. Create User Object
        User user = new User();

        user.setCollegePin(request.getCollegePin());
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhoneNumber());
        user.setRole("CUSTOMER");

        // 5. Hash Password using BCrypt
        user.setPasswordHash(
                passwordEncoder.encode(request.getPassword())
        );

        // 6. Save User
        return userRepository.save(user);
    }

    // USER LOGIN
    public User loginUser(LoginRequest request) {

        String identifier = request.getIdentifier().trim();

        Optional<User> optionalUser;

        // 1. Find user using Email
        if (identifier.contains("@")) {

            optionalUser = userRepository.findByEmail(identifier);

        }
        // 2. Find user using College PIN or Phone
        else if (identifier.matches("\\d{10}")) {

            optionalUser = userRepository.findByCollegePin(identifier);

            // If PIN not found, check Phone
            if (optionalUser.isEmpty()) {
                optionalUser = userRepository.findByPhone(identifier);
            }

        }
        // 3. Other phone formats
        else {

            optionalUser = userRepository.findByPhone(identifier);
        }

        // 4. Verify user exists
        User user = optionalUser.orElseThrow(() ->
                new IllegalArgumentException(
                        "Invalid credentials"
                )
        );

        // 5. Verify password using BCrypt
        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPasswordHash())) {

            throw new IllegalArgumentException(
                    "Invalid credentials"
            );
        }

        // 6. Return authenticated user
        return user;
    }

    // GENERATE JWT TOKEN
    public String generateToken(User user) {

        return jwtService.generateToken(
                user.getCollegePin()
        );
    }
}
