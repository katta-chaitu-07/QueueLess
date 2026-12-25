
package com.queueless.backend.repository;

import com.queueless.backend.entity.ServiceRequest;
import com.queueless.backend.entity.RequestStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServiceRequestRepository
        extends JpaRepository<ServiceRequest, Long> {

    List<ServiceRequest> findByStudentCollegePin(String collegePin);

    List<ServiceRequest> findByDepartmentDepartmentId(Long departmentId);

    List<ServiceRequest> findByStatus(RequestStatus status);

    List<ServiceRequest> findByDepartmentDepartmentIdAndStatus(
            Long departmentId,
            RequestStatus status
    );
}
