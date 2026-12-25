
package com.queueless.backend.controller;

import com.queueless.backend.dto.FacultyResponse;
import com.queueless.backend.dto.UpdateFacultyRequest;
import com.queueless.backend.service.FacultyService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/faculty")
@PreAuthorize("hasRole('ADMIN')")
public class FacultyController {

    private final FacultyService facultyService;

    public FacultyController(FacultyService facultyService) {
        this.facultyService = facultyService;
    }

    // GET ALL FACULTY
    @GetMapping
    public ResponseEntity<List<FacultyResponse>> getAllFaculty() {

        return ResponseEntity.ok(
                facultyService.getAllFaculty()
        );
    }

    // GET FACULTY BY ID
    @GetMapping("/{facultyId}")
    public ResponseEntity<FacultyResponse> getFacultyById(
            @PathVariable String facultyId
    ) {

        return ResponseEntity.ok(
                facultyService.getFacultyById(facultyId)
        );
    }

    // UPDATE FACULTY
    @PutMapping("/{facultyId}")
    public ResponseEntity<FacultyResponse> updateFaculty(
            @PathVariable String facultyId,
            @Valid @RequestBody UpdateFacultyRequest request
    ) {

        return ResponseEntity.ok(
                facultyService.updateFaculty(facultyId, request)
        );
    }

    // ACTIVATE / DEACTIVATE FACULTY
    @PatchMapping("/{facultyId}/status")
    public ResponseEntity<FacultyResponse> updateFacultyStatus(
            @PathVariable String facultyId,
            @RequestBody Map<String, Boolean> request
    ) {

        Boolean active = request.get("active");

        if (active == null) {
            throw new IllegalArgumentException(
                    "Active status is required"
            );
        }

        return ResponseEntity.ok(
                facultyService.updateFacultyStatus(facultyId, active)
        );
    }
}
