
package com.queueless.backend.repository;

import com.queueless.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, String> {

    Optional<User> findByEmail(String email);

    Optional<User> findByCollegePin(String collegePin);

    Optional<User> findByPhone(String phone);

    boolean existsByCollegePin(String collegePin);

    boolean existsByEmail(String email);

    boolean existsByPhone(String phone);

    // Faculty management
    List<User> findByRole(String role);

    Optional<User> findByCollegePinAndRole(
            String collegePin,
            String role
    );

    // Existing department-specific queries
    List<User> findByDepartmentDepartmentIdAndRole(
            Long departmentId,
            String role
    );

    Optional<User> findByDepartmentDepartmentIdAndRoleAndCollegePin(
            Long departmentId,
            String role,
            String collegePin
    );
}
