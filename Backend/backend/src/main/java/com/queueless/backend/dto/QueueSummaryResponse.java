
package com.queueless.backend.dto;

public class QueueSummaryResponse {

    private Long queueId;
    private long waitingCount;
    private long servingCount;
    private long completedCount;
    private long skippedCount;
    private long cancelledCount;
    private long totalTickets;

    public QueueSummaryResponse() {
    }

    public QueueSummaryResponse(
            Long queueId,
            long waitingCount,
            long servingCount,
            long completedCount,
            long skippedCount,
            long cancelledCount,
            long totalTickets
    ) {
        this.queueId = queueId;
        this.waitingCount = waitingCount;
        this.servingCount = servingCount;
        this.completedCount = completedCount;
        this.skippedCount = skippedCount;
        this.cancelledCount = cancelledCount;
        this.totalTickets = totalTickets;
    }

    public Long getQueueId() {
        return queueId;
    }

    public void setQueueId(Long queueId) {
        this.queueId = queueId;
    }

    public long getWaitingCount() {
        return waitingCount;
    }

    public void setWaitingCount(long waitingCount) {
        this.waitingCount = waitingCount;
    }

    public long getServingCount() {
        return servingCount;
    }

    public void setServingCount(long servingCount) {
        this.servingCount = servingCount;
    }

    public long getCompletedCount() {
        return completedCount;
    }

    public void setCompletedCount(long completedCount) {
        this.completedCount = completedCount;
    }

    public long getSkippedCount() {
        return skippedCount;
    }

    public void setSkippedCount(long skippedCount) {
        this.skippedCount = skippedCount;
    }

    public long getCancelledCount() {
        return cancelledCount;
    }

    public void setCancelledCount(long cancelledCount) {
        this.cancelledCount = cancelledCount;
    }

    public long getTotalTickets() {
        return totalTickets;
    }

    public void setTotalTickets(long totalTickets) {
        this.totalTickets = totalTickets;
    }
}
