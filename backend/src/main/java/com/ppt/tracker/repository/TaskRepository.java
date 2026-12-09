package com.ppt.tracker.repository;

import com.ppt.tracker.model.AppUser;
import com.ppt.tracker.model.Priority;
import com.ppt.tracker.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByUserOrderByCreatedAtDesc(AppUser user);

    List<Task> findByUserAndCompleted(AppUser user, boolean completed);

    List<Task> findByUserAndPriority(AppUser user, Priority priority);

    List<Task> findByUserAndPriorityAndCompleted(AppUser user, Priority priority, boolean completed);

    Task findByUserAndTitle(AppUser user, String title);
}
