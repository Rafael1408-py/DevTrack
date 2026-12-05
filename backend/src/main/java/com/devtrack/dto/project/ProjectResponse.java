package com.devtrack.dto.project;

import com.devtrack.entity.Project;

import java.time.Instant;

public record ProjectResponse(
        Long id,
        String name,
        String description,
        long totalTasks,
        long completedTasks,
        Instant createdAt,
        Instant updatedAt
) {
    public static ProjectResponse from(Project project, long totalTasks, long completedTasks) {
        return new ProjectResponse(
                project.getId(),
                project.getName(),
                project.getDescription(),
                totalTasks,
                completedTasks,
                project.getCreatedAt(),
                project.getUpdatedAt());
    }
}
