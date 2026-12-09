package com.ppt.tracker.dto.task;

public class TaskResponse {
    private Long id;
    private String title;
    private String description;
    private boolean completed;
    private com.ppt.tracker.model.Priority priority;
    private java.time.LocalDate dueDate;
    private java.time.LocalDateTime createdAt;
    private Long userId;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
    public com.ppt.tracker.model.Priority getPriority() { return priority; }
    public void setPriority(com.ppt.tracker.model.Priority priority) { this.priority = priority; }
    public java.time.LocalDate getDueDate() { return dueDate; }
    public void setDueDate(java.time.LocalDate dueDate) { this.dueDate = dueDate; }
    public java.time.LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(java.time.LocalDateTime createdAt) { this.createdAt = createdAt; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
}