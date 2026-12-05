package com.devtrack.service;

import com.devtrack.dto.dashboard.DashboardResponse;
import com.devtrack.dto.task.TaskResponse;
import com.devtrack.entity.TaskPriority;
import com.devtrack.entity.TaskStatus;
import com.devtrack.entity.User;
import com.devtrack.repository.ProjectRepository;
import com.devtrack.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private static final int DUE_SOON_DAYS = 7;

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;

    public DashboardService(ProjectRepository projectRepository, TaskRepository taskRepository) {
        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
    }

    public DashboardResponse build(User user) {
        Long userId = user.getId();
        LocalDate today = LocalDate.now();

        Map<TaskStatus, Long> byStatus = new EnumMap<>(TaskStatus.class);
        for (TaskStatus status : TaskStatus.values()) {
            byStatus.put(status, taskRepository.countByProjectOwnerIdAndStatus(userId, status));
        }

        Map<TaskPriority, Long> byPriority = new EnumMap<>(TaskPriority.class);
        for (TaskPriority priority : TaskPriority.values()) {
            byPriority.put(priority, taskRepository.countByProjectOwnerIdAndPriority(userId, priority));
        }

        long totalTasks = taskRepository.countByProjectOwnerId(userId);
        long completed = byStatus.get(TaskStatus.CONCLUIDA);
        double completionRate = totalTasks == 0 ? 0 : Math.round(completed * 1000.0 / totalTasks) / 10.0;

        long overdue = taskRepository.countByProjectOwnerIdAndStatusNotAndDueDateBefore(
                userId, TaskStatus.CONCLUIDA, today);
        long dueSoon = taskRepository.countByProjectOwnerIdAndStatusNotAndDueDateBetween(
                userId, TaskStatus.CONCLUIDA, today, today.plusDays(DUE_SOON_DAYS));

        List<TaskResponse> upcoming = taskRepository
                .findTop5ByProjectOwnerIdAndStatusNotAndDueDateIsNotNullOrderByDueDateAsc(userId, TaskStatus.CONCLUIDA)
                .stream()
                .map(task -> TaskResponse.from(task, today))
                .toList();

        return new DashboardResponse(
                projectRepository.countByOwnerId(userId),
                totalTasks,
                byStatus,
                byPriority,
                overdue,
                dueSoon,
                completionRate,
                projectRepository.findProgressByOwnerId(userId),
                upcoming);
    }
}
