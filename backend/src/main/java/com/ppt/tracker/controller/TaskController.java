package com.ppt.tracker.controller;

import com.ppt.tracker.dto.task.TaskCreateRequest;
import com.ppt.tracker.dto.task.TaskResponse;
import com.ppt.tracker.dto.task.TaskUpdateRequest;
import com.ppt.tracker.exception.AuthException;
import com.ppt.tracker.model.AppUser;
import com.ppt.tracker.model.Priority;
import com.ppt.tracker.service.TaskService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public ResponseEntity<List<TaskResponse>> getAllTasks(
            @RequestParam(required = false) Priority priority,
            @RequestParam(required = false) Boolean completed,
            HttpServletRequest request) {

        return ResponseEntity.ok(taskService.listTasks(currentUser(request), priority, completed));
    }

    @PostMapping
    public ResponseEntity<TaskResponse> createTask(
            @RequestBody TaskCreateRequest request,
            HttpServletRequest httpRequest) {

        return new ResponseEntity<>(taskService.createTask(currentUser(httpRequest), request), HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TaskResponse> getTaskById(
            @PathVariable Long id,
            HttpServletRequest httpRequest) {

        return ResponseEntity.ok(taskService.getTask(currentUser(httpRequest), id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaskResponse> updateTask(
            @PathVariable Long id,
            @RequestBody TaskUpdateRequest request,
            HttpServletRequest httpRequest) {

        return ResponseEntity.ok(taskService.updateTask(currentUser(httpRequest), id, request));
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<TaskResponse> toggleCompletion(
            @PathVariable Long id,
            HttpServletRequest httpRequest) {

        return ResponseEntity.ok(taskService.toggleTask(currentUser(httpRequest), id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteTask(
            @PathVariable Long id,
            HttpServletRequest httpRequest) {

        taskService.deleteTask(currentUser(httpRequest), id);
        return ResponseEntity.ok("Task deleted successfully");
    }

    private AppUser currentUser(HttpServletRequest request) {
        AppUser user = (AppUser) request.getAttribute("authenticatedUser");
        if (user == null) {
            throw new AuthException("Authentication required");
        }
        return user;
    }
}
