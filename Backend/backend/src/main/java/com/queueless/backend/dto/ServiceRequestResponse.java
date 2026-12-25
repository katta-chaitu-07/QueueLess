
package com.queueless.backend.dto;

import com.queueless.backend.entity.RequestStatus;

import java.time.LocalDateTime;

public class ServiceRequestResponse {

    private Long requestId;
    private String studentPin;
    private String studentName;
    private Long departmentId;
    private String departmentName;
    private String requestTitle;
    private String description;
    private RequestStatus status;
    private LocalDateTime createdAt;

    public ServiceRequestResponse(
            Long requestId,
            String studentPin,
            String studentName,
            Long departmentId,
            String departmentName,
            String requestTitle,
            String description,
            RequestStatus status,
            LocalDateTime createdAt
    ) {
        this.requestId = requestId;
        this.studentPin = studentPin;
        this.studentName = studentName;
        this.departmentId = departmentId;
        this.departmentName = departmentName;
        this.requestTitle = requestTitle;
        this.description = description;
        this.status = status;
        this.createdAt = createdAt;
    }

    public Long getRequestId() {
        return requestId;
    }

    public String getStudentPin() {
        return studentPin;
    }

    public String getStudentName() {
        return studentName;
    }

    public Long getDepartmentId() {
        return departmentId;
    }

    public String getDepartmentName() {
        return departmentName;
    }

    public String getRequestTitle() {
        return requestTitle;
    }

    public String getDescription() {
        return description;
    }

    public RequestStatus getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
