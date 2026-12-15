
package com.queueless.backend.dto;

public class QueueResponse {

    private Long queueId;
    private String queueName;
    private String description;
    private boolean active;
    private Long departmentId;

    public QueueResponse(
            Long queueId,
            String queueName,
            String description,
            boolean active,
            Long departmentId) {

        this.queueId = queueId;
        this.queueName = queueName;
        this.description = description;
        this.active = active;
        this.departmentId = departmentId;
    }

    public Long getQueueId() {
        return queueId;
    }

    public String getQueueName() {
        return queueName;
    }

    public String getDescription() {
        return description;
    }

    public boolean isActive() {
        return active;
    }

    public Long getDepartmentId() {
        return departmentId;
    }
}
