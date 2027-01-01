
package com.queueless.backend.controller;

import com.queueless.backend.entity.User;
import com.queueless.backend.service.UserService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // GET CURRENT LOGGED-IN USER
    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('STUDENT', 'STAFF', 'ADMIN')")
    public ResponseEntity<Map<String, Object>> getCurrentUser(
            Authentication authentication) {

        if (authentication == null ||
                !(authentication.getPrincipal() instanceof User user)) {

            throw new AuthenticationCredentialsNotFoundException(
                    "User is not authenticated"
            );
        }

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("collegePin", user.getCollegePin());
        response.put("fullName", user.getFullName());
        response.put("email", user.getEmail());
        response.put("phone", user.getPhone());
        response.put("role", user.getRole());

        return ResponseEntity.ok(response);
    }

    // GET FACULTY MEMBERS BY DEPARTMENT
    @GetMapping("/department/{departmentId}/faculty")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<Map<String, Object>>> getFacultyByDepartment(
            @PathVariable Long departmentId) {

        List<User> facultyMembers =
                userService.getFacultyByDepartment(departmentId);

        List<Map<String, Object>> response = facultyMembers.stream()
                .map(faculty -> {
                    Map<String, Object> facultyData =
                            new LinkedHashMap<>();

                    facultyData.put(
                            "collegePin",
                            faculty.getCollegePin()
                    );

                    facultyData.put(
                            "fullName",
                            faculty.getFullName()
                    );

                    facultyData.put(
                            "departmentId",
                            faculty.getDepartment() != null
                                    ? faculty.getDepartment().getDepartmentId()
                                    : null
                    );

                    return facultyData;
                })
                .toList();

        return ResponseEntity.ok(response);
    }
}
