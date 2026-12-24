
package com.queueless.backend.service;

import com.queueless.backend.dto.LoginRequest;
import com.queueless.backend.dto.RegisterUserRequest;
import com.queueless.backend.dto.CreateFacultyRequest;

import com.queueless.backend.entity.User;
import com.queueless.backend.entity.Department;

import com.queueless.backend.repository.UserRepository;
import com.queueless.backend.repository.DepartmentRepository;

import com.queueless.backend.security.JwtService;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.Map;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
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
        user.setPhone(
                request.getPhoneNumber() == null
                        || request.getPhoneNumber().isBlank()
                        ? null
                        : request.getPhoneNumber()
        );

        user.setPasswordHash(
                passwordEncoder.encode(request.getPassword())
        );

        // Public registration always creates STUDENT
        user.setRole("STUDENT");

        userRepository.save(user);

        return "Student registered successfully";
    }

    // ADMIN CREATES FACULTY
    @Transactional
    public String createFaculty(CreateFacultyRequest request) {

        if (userRepository.existsByCollegePin(request.getCollegePin())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Faculty ID already registered"
            );
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already registered"
            );
        }

        String phone = request.getPhoneNumber();

        if (phone != null && !phone.isBlank()
                && userRepository.existsByPhone(phone)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Phone number already registered"
            );
        }

        Department department = departmentRepository
                .findById(request.getDepartmentId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Department not found"
                ));

        if (!department.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot assign faculty to an inactive department"
            );
        }

        User faculty = new User();

        faculty.setCollegePin(request.getCollegePin());
        faculty.setFullName(request.getFullName());
        faculty.setEmail(request.getEmail());
        faculty.setPhone(
                phone == null || phone.isBlank() ? null : phone
        );

        faculty.setPasswordHash(
                passwordEncoder.encode(request.getPassword())
        );

        faculty.setRole("STAFF");
        faculty.setDepartment(department);

        userRepository.save(faculty);

        return "Faculty created successfully";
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
