package com.queueless.backend.service;

import com.queueless.backend.dto.RegisterUserRequest;
import com.queueless.backend.entity.User;
import com.queueless.backend.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // Constructor Dependency Injection
    public UserService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User registerUser(RegisterUserRequest request) {

        // 1. Check duplicate College PIN
        if (userRepository.existsById(request.getCollegePin())) {
            throw new IllegalArgumentException(
                    "College PIN already registered"
            );
        }

        // 2. Check duplicate Email
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new IllegalArgumentException(
                    "Email already registered"
            );
        }

        // 3. Check duplicate Phone Number
        if (userRepository.findByPhone(request.getPhoneNumber()).isPresent()) {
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
        user.setRole("STUDENT");

        // 5. Hash Password using BCrypt
        user.setPasswordHash(
                passwordEncoder.encode(request.getPassword())
        );

        // 6. Save User into Database
        return userRepository.save(user);
    }
}