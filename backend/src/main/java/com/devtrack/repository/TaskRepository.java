package com.devtrack.repository;

import com.devtrack.entity.Task;
import com.devtrack.entity.TaskPriority;
import com.devtrack.entity.TaskStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long>, JpaSpecificationExecutor<Task> {

    @Override
    @EntityGraph(attributePaths = "project")
    Page<Task> findAll(Specification<Task> spec, Pageable pageable);

    @EntityGraph(attributePaths = "project")
    Optional<Task> findByIdAndProjectOwnerId(Long id, Long ownerId);

    // ---- contagens usadas em projetos e no dashboard ----

    long countByProjectId(Long projectId);

    long countByProjectIdAndStatus(Long projectId, TaskStatus status);

    long countByProjectOwnerId(Long ownerId);

    long countByProjectOwnerIdAndStatus(Long ownerId, TaskStatus status);

    long countByProjectOwnerIdAndPriority(Long ownerId, TaskPriority priority);

    long countByProjectOwnerIdAndStatusNotAndDueDateBefore(Long ownerId, TaskStatus status, LocalDate date);

    long countByProjectOwnerIdAndStatusNotAndDueDateBetween(Long ownerId, TaskStatus status,
                                                            LocalDate from, LocalDate to);

    @EntityGraph(attributePaths = "project")
    List<Task> findTop5ByProjectOwnerIdAndStatusNotAndDueDateIsNotNullOrderByDueDateAsc(Long ownerId,
                                                                                         TaskStatus status);
}
