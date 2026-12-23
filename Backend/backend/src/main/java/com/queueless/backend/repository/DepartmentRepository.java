package com.queueless.backend.repository;

import com.queueless.backend.entity.Department;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DepartmentRepository
        extends JpaRepository<Department, Long> {

    // Find department by exact name
    Optional<Department> findByDepartmentName(String departmentName);

    // Check duplicate department name
    boolean existsByDepartmentName(String departmentName);

    // Check duplicate name ignoring uppercase/lowercase
    boolean existsByDepartmentNameIgnoreCase(String departmentName);

    // Retrieve only active departments
    List<Department> findByActiveTrue();
}
