package com.queueless.backend.service;

import com.queueless.backend.entity.Department;
import com.queueless.backend.repository.DepartmentRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    // CREATE DEPARTMENT
    @Transactional
    public Department createDepartment(Department department) {

        if (department.getDepartmentName() == null ||
                department.getDepartmentName().isBlank()) {
            throw new RuntimeException("Department name is required");
        }

        String departmentName =
                department.getDepartmentName().trim();

        if (departmentRepository.existsByDepartmentNameIgnoreCase(
                departmentName)) {
            throw new RuntimeException("Department already exists");
        }

        department.setDepartmentId(null);
        department.setDepartmentName(departmentName);
        department.setActive(true);

        return departmentRepository.save(department);
    }

    // GET ALL ACTIVE DEPARTMENTS
    public List<Department> getAllDepartments() {
        return departmentRepository.findByActiveTrue();
    }

    // GET DEPARTMENT BY ID
    public Optional<Department> getDepartmentById(Long id) {
        return departmentRepository.findById(id)
                .filter(Department::isActive);
    }

    // UPDATE DEPARTMENT
    @Transactional
    public Department updateDepartment(
            Long id, Department updatedDepartment) {

        Department existingDepartment =
                departmentRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException("Department not found"));

        if (!existingDepartment.isActive()) {
            throw new RuntimeException("Cannot update inactive department");
        }

        if (updatedDepartment.getDepartmentName() == null ||
                updatedDepartment.getDepartmentName().isBlank()) {
            throw new RuntimeException("Department name is required");
        }

        String newName =
                updatedDepartment.getDepartmentName().trim();

        boolean nameChanged =
                !existingDepartment.getDepartmentName()
                        .equalsIgnoreCase(newName);

        if (nameChanged &&
                departmentRepository.existsByDepartmentNameIgnoreCase(
                        newName)) {
            throw new RuntimeException("Department already exists");
        }

        existingDepartment.setDepartmentName(newName);
        existingDepartment.setDescription(
                updatedDepartment.getDescription());

        return departmentRepository.save(existingDepartment);
    }

    // SOFT DELETE DEPARTMENT
    @Transactional
    public void deleteDepartment(Long id) {

        Department department =
                departmentRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException("Department not found"));

        if (!department.isActive()) {
            throw new RuntimeException("Department is already inactive");
        }

        department.setActive(false);

        departmentRepository.save(department);
    }
}
