package com.devtrack.dto.task;

import com.devtrack.entity.TaskStatus;
import jakarta.validation.constraints.NotNull;

public record TaskStatusRequest(
        @NotNull(message = "O status é obrigatório")
        TaskStatus status
) {
}
