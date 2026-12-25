
package com.queueless.backend.service;

import com.queueless.backend.dto.FacultyResponse;
import com.queueless.backend.dto.UpdateFacultyRequest;
import com.queueless.backend.entity.Department;
import com.queueless.backend.entity.User;
import com.queueless.backend.repository.DepartmentRepository;
import com.queueless.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class FacultyService {

    private static final String FACULTY_ROLE = "STAFF";

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;

    public FacultyService(
            UserRepository userRepository,
            DepartmentRepository departmentRepository
    ) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
    }

    // GET ALL FACULTY
    @Transactional(readOnly = true)
    public List<FacultyResponse> getAllFaculty() {

        return userRepository.findByRole(FACULTY_ROLE)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // GET FACULTY BY ID
    @Transactional(readOnly = true)
    public FacultyResponse getFacultyById(String facultyId) {

        User faculty = findFaculty(facultyId);

        return convertToResponse(faculty);
    }

    // UPDATE FACULTY
    @Transactional
    public FacultyResponse updateFaculty(
            String facultyId,
            UpdateFacultyRequest request
    ) {

        User faculty = findFaculty(facultyId);

        // Check duplicate email
        userRepository.findByEmail(request.getEmail())
                .ifPresent(existing -> {
                    if (!existing.getCollegePin().equals(facultyId)) {
                        throw new ResponseStatusException(
                                HttpStatus.CONFLICT,
                                "Email already registered"
                        );
                    }
                });

        String phone = request.getPhoneNumber();

        // Check duplicate phone
        if (phone != null && !phone.isBlank()) {
            userRepository.findByPhone(phone)
                    .ifPresent(existing -> {
                        if (!existing.getCollegePin().equals(facultyId)) {
                            throw new ResponseStatusException(
                                    HttpStatus.CONFLICT,
                                    "Phone number already registered"
                            );
                        }
                    });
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

        faculty.setFullName(request.getFullName());
        faculty.setEmail(request.getEmail());
        faculty.setPhone(
                phone == null || phone.isBlank() ? null : phone
        );
        faculty.setDepartment(department);

        User updatedFaculty = userRepository.save(faculty);

        return convertToResponse(updatedFaculty);
    }

    // ACTIVATE / DEACTIVATE FACULTY
    @Transactional
    public FacultyResponse updateFacultyStatus(
            String facultyId,
            boolean active
    ) {

        User faculty = findFaculty(facultyId);

        faculty.setActive(active);

        User updatedFaculty = userRepository.save(faculty);

        return convertToResponse(updatedFaculty);
    }

    // FIND FACULTY SAFELY
    private User findFaculty(String facultyId) {

        return userRepository
                .findByCollegePinAndRole(facultyId, FACULTY_ROLE)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Faculty member not found"
                ));
    }

    // CONVERT ENTITY TO RESPONSE
    private FacultyResponse convertToResponse(User faculty) {

        Department department = faculty.getDepartment();

        return new FacultyResponse(
                faculty.getCollegePin(),
                faculty.getFullName(),
                faculty.getEmail(),
                faculty.getPhone(),
                department != null ? department.getDepartmentId() : null,
                department != null ? department.getDepartmentName() : null,
                faculty.isActive()
        );
    }
}
