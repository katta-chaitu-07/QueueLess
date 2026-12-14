
package com.queueless.backend.dto;

import java.time.LocalDateTime;

public record QueueTicketResponse(
        Long ticketId,
        String ticketNumber,
        Integer position,
        String status,
        LocalDateTime createdAt,
        Long queueId,
        String queueName,
        String collegePin
) {
}
