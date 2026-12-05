package com.devtrack.repository;

import com.devtrack.dto.task.TaskFilter;
import com.devtrack.entity.Task;
import com.devtrack.entity.TaskStatus;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Monta a consulta dinâmica de tarefas. O filtro por dono é sempre aplicado,
 * garantindo que um usuário nunca enxergue tarefas de outro.
 */
public final class TaskSpecifications {

    private TaskSpecifications() {
    }

    public static Specification<Task> forOwner(Long ownerId, TaskFilter filter, LocalDate today) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            predicates.add(cb.equal(root.get("project").get("owner").get("id"), ownerId));

            if (filter.projectId() != null) {
                predicates.add(cb.equal(root.get("project").get("id"), filter.projectId()));
            }
            if (filter.status() != null) {
                predicates.add(cb.equal(root.get("status"), filter.status()));
            }
            if (filter.priority() != null) {
                predicates.add(cb.equal(root.get("priority"), filter.priority()));
            }
            if (filter.dueFrom() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("dueDate"), filter.dueFrom()));
            }
            if (filter.dueTo() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("dueDate"), filter.dueTo()));
            }
            if (Boolean.TRUE.equals(filter.overdue())) {
                predicates.add(cb.lessThan(root.get("dueDate"), today));
                predicates.add(cb.notEqual(root.get("status"), TaskStatus.CONCLUIDA));
            }
            if (filter.search() != null && !filter.search().isBlank()) {
                String pattern = "%" + escapeLike(filter.search().trim().toLowerCase()) + "%";
                predicates.add(cb.like(cb.lower(root.get("title")), pattern, '\\'));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private static String escapeLike(String value) {
        return value
                .replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_");
    }
}
