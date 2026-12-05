package com.devtrack.dto.task;

import com.devtrack.entity.TaskPriority;
import com.devtrack.entity.TaskStatus;

import java.time.LocalDate;

/**
 * Filtros aceitos na listagem de tarefas. Todos são opcionais e combináveis.
 *
 * @param overdue quando verdadeiro, retorna apenas tarefas atrasadas (prazo vencido e não concluídas)
 * @param search  trecho do título (sem diferenciar maiúsculas de minúsculas)
 */
public record TaskFilter(
        Long projectId,
        TaskStatus status,
        TaskPriority priority,
        LocalDate dueFrom,
        LocalDate dueTo,
        Boolean overdue,
        String search
) {
}
