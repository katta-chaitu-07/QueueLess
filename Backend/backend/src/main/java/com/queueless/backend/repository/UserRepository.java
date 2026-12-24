
package com.queueless.backend.repository;

import com.queueless.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, String> {

    // Find user using email
    Optional<User> findByEmail(String email);

    // Find user using college PIN
    Optional<User> findByCollegePin(String collegePin);

    // Find user using phone
    Optional<User> findByPhone(String phone);

    // Check duplicate college PIN
    boolean existsByCollegePin(String collegePin);

    // Check duplicate email
    boolean existsByEmail(String email);

    // Check duplicate phone number
    boolean existsByPhone(String phone);

    // Find all faculty members belonging to a department
    List<User> findByDepartmentDepartmentIdAndRole(
            Long departmentId,
            String role
    );

    // Find a particular faculty member in a department
    Optional<User> findByDepartmentDepartmentIdAndRoleAndCollegePin(
            Long departmentId,
            String role,
            String collegePin
    );
}
