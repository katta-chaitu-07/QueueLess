
package com.queueless.backend.controller;

import com.queueless.backend.dto.StudentResponse;
import com.queueless.backend.entity.User;
import com.queueless.backend.repository.UserRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/students")
@PreAuthorize("hasRole('ADMIN')")
public class StudentController {

    private final UserRepository userRepository;

    public StudentController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping
    public List<StudentResponse> getAllStudents() {

        return userRepository.findByRole("STUDENT")
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    private StudentResponse convertToResponse(User student) {
        return new StudentResponse(
                student.getCollegePin(),
                student.getFullName(),
                student.getEmail(),
                student.getPhone(),
                student.isActive()
        );
    }
}
