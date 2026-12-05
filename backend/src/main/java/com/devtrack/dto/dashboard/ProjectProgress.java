package com.devtrack.dto.dashboard;

/**
 * Progresso de um projeto. Também é usado como alvo do construtor JPQL
 * em {@code ProjectRepository#findProgressByOwnerId}.
 */
public record ProjectProgress(Long id, String name, Long totalTasks, Long completedTasks) {
}
