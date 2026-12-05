package com.devtrack.dto.dashboard;

import com.devtrack.dto.task.TaskResponse;
import com.devtrack.entity.TaskPriority;
import com.devtrack.entity.TaskStatus;

import java.util.List;
import java.util.Map;

public record DashboardResponse(
        long totalProjects,
        long totalTasks,
        Map<TaskStatus, Long> tasksByStatus,
        Map<TaskPriority, Long> tasksByPriority,
        long overdueTasks,
        long dueSoonTasks,
        double completionRate,
        List<ProjectProgress> projects,
        List<TaskResponse> upcomingTasks
) {
}
