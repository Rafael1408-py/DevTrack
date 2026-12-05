package com.devtrack.repository;

import com.devtrack.dto.dashboard.ProjectProgress;
import com.devtrack.entity.Project;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    Page<Project> findByOwnerId(Long ownerId, Pageable pageable);

    Page<Project> findByOwnerIdAndNameContainingIgnoreCase(Long ownerId, String name, Pageable pageable);

    Optional<Project> findByIdAndOwnerId(Long id, Long ownerId);

    long countByOwnerId(Long ownerId);

    @Query("""
            select new com.devtrack.dto.dashboard.ProjectProgress(
                p.id,
                p.name,
                count(t),
                count(case when t.status = com.devtrack.entity.TaskStatus.CONCLUIDA then 1 end))
            from Project p
            left join p.tasks t
            where p.owner.id = :userId
            group by p.id, p.name
            order by p.name
            """)
    List<ProjectProgress> findProgressByOwnerId(@Param("userId") Long userId);
}
