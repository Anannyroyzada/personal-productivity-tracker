package com.ppt.tracker.dto.task;

public class TaskUpdateRequest {
    private String title;
    private String description;
    private com.ppt.tracker.model.Priority priority;
    private java.time.LocalDate dueDate;
    private boolean completed;

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public com.ppt.tracker.model.Priority getPriority() { return priority; }
    public void setPriority(com.ppt.tracker.model.Priority priority) { this.priority = priority; }
    public java.time.LocalDate getDueDate() { return dueDate; }
    public void setDueDate(java.time.LocalDate dueDate) { this.dueDate = dueDate; }
    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
}