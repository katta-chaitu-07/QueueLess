
package com.queueless.backend.service;

import com.queueless.backend.entity.Department;
import com.queueless.backend.repository.DepartmentRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    public Department createDepartment(Department department) {

        if (departmentRepository.existsByDepartmentName(
                department.getDepartmentName())) {
            throw new RuntimeException("Department already exists");
        }

        department.setDepartmentId(null);
        department.setActive(true);

        return departmentRepository.save(department);
    }

    public List<Department> getAllDepartments() {
        return departmentRepository.findAll();
    }

    public Optional<Department> getDepartmentById(Long id) {
        return departmentRepository.findById(id);
    }

    public Department updateDepartment(Long id, Department updatedDepartment) {

        Department existingDepartment = departmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Department not found"));

        String newName = updatedDepartment.getDepartmentName();

        if (newName == null || newName.isBlank()) {
            throw new RuntimeException("Department name is required");
        }

        boolean nameChanged = !existingDepartment.getDepartmentName()
                .equalsIgnoreCase(newName.trim());

        if (nameChanged &&
                departmentRepository.existsByDepartmentName(newName.trim())) {
            throw new RuntimeException("Department already exists");
        }

        existingDepartment.setDepartmentName(newName.trim());
        existingDepartment.setDescription(updatedDepartment.getDescription());
        existingDepartment.setActive(updatedDepartment.isActive());

        return departmentRepository.save(existingDepartment);
    }

    public void deleteDepartment(Long id) {

        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Department not found"));

        department.setActive(false);

        departmentRepository.save(department);
    }
}
