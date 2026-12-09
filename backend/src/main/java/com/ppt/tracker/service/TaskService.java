package com.ppt.tracker.service;

import com.ppt.tracker.dto.task.TaskCreateRequest;
import com.ppt.tracker.dto.task.TaskResponse;
import com.ppt.tracker.dto.task.TaskUpdateRequest;
import com.ppt.tracker.exception.AuthException;
import com.ppt.tracker.exception.ValidationException;
import com.ppt.tracker.model.AppUser;
import com.ppt.tracker.model.Priority;
import com.ppt.tracker.model.Task;
import com.ppt.tracker.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> listTasks(AppUser user, Priority priority, Boolean completed) {
        List<Task> tasks;
        if (priority != null && completed != null) {
            tasks = taskRepository.findByUserAndPriorityAndCompleted(user, priority, completed);
        } else if (priority != null) {
            tasks = taskRepository.findByUserAndPriority(user, priority);
        } else if (completed != null) {
            tasks = taskRepository.findByUserAndCompleted(user, completed);
        } else {
            tasks = taskRepository.findByUserOrderByCreatedAtDesc(user);
        }
        return tasks.stream().map(this::toResponse).toList();
    }

    @Transactional
    public TaskResponse createTask(AppUser user, TaskCreateRequest request) {
        if (request.getTitle() == null || request.getTitle().trim().isEmpty()) {
            throw new ValidationException("Task title is required");
        }

        Task task = new Task();
        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());
        task.setPriority(request.getPriority() != null ? request.getPriority() : Priority.LOW);
        task.setDueDate(request.getDueDate());
        task.setCompleted(false);
        task.setUser(user);
        task.setCreatedAt(LocalDateTime.now());

        return toResponse(taskRepository.save(task));
    }

    @Transactional(readOnly = true)
    public TaskResponse getTask(AppUser user, Long id) {
        return toResponse(findOwnedTask(id, user));
    }

    @Transactional
    public TaskResponse updateTask(AppUser user, Long id, TaskUpdateRequest request) {
        Task task = findOwnedTask(id, user);

        if (request.getTitle() != null && !request.getTitle().trim().isEmpty()) {
            task.setTitle(request.getTitle().trim());
        }
        if (request.getDescription() != null) {
            task.setDescription(request.getDescription());
        }
        if (request.getPriority() != null) {
            task.setPriority(request.getPriority());
        }
        if (request.getDueDate() != null) {
            task.setDueDate(request.getDueDate());
        }
        task.setCompleted(request.isCompleted());

        return toResponse(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse toggleTask(AppUser user, Long id) {
        Task task = findOwnedTask(id, user);
        task.setCompleted(!task.isCompleted());
        return toResponse(taskRepository.save(task));
    }

    @Transactional
    public void deleteTask(AppUser user, Long id) {
        Task task = findOwnedTask(id, user);
        taskRepository.delete(task);
    }

    private Task findOwnedTask(Long id, AppUser user) {
        return taskRepository.findById(id)
                .filter(t -> t.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> new AuthException("Task not found or access denied"));
    }

    public TaskResponse toResponse(Task task) {
        TaskResponse response = new TaskResponse();
        response.setId(task.getId());
        response.setTitle(task.getTitle());
        response.setDescription(task.getDescription());
        response.setCompleted(task.isCompleted());
        response.setPriority(task.getPriority());
        response.setDueDate(task.getDueDate());
        response.setCreatedAt(task.getCreatedAt());
        response.setUserId(task.getUser().getId());
        return response;
    }
}
