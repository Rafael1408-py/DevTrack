package com.devtrack.service;

import com.devtrack.dto.PageResponse;
import com.devtrack.dto.project.ProjectRequest;
import com.devtrack.dto.project.ProjectResponse;
import com.devtrack.entity.Project;
import com.devtrack.entity.TaskStatus;
import com.devtrack.entity.User;
import com.devtrack.exception.ResourceNotFoundException;
import com.devtrack.repository.ProjectRepository;
import com.devtrack.repository.TaskRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;

    public ProjectService(ProjectRepository projectRepository, TaskRepository taskRepository) {
        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
    }

    public PageResponse<ProjectResponse> list(User user, String search, Pageable pageable) {
        Page<Project> page = (search == null || search.isBlank())
                ? projectRepository.findByOwnerId(user.getId(), pageable)
                : projectRepository.findByOwnerIdAndNameContainingIgnoreCase(user.getId(), search.trim(), pageable);

        return PageResponse.from(page.map(this::toResponse));
    }

    public ProjectResponse get(User user, Long id) {
        return toResponse(findOwned(user, id));
    }

    @Transactional
    public ProjectResponse create(User user, ProjectRequest request) {
        Project project = new Project(request.name().trim(), clean(request.description()), user);
        return toResponse(projectRepository.save(project));
    }

    @Transactional
    public ProjectResponse update(User user, Long id, ProjectRequest request) {
        Project project = findOwned(user, id);
        project.setName(request.name().trim());
        project.setDescription(clean(request.description()));
        return toResponse(project);
    }

    @Transactional
    public void delete(User user, Long id) {
        projectRepository.delete(findOwned(user, id));
    }

    // ---- internos ----

    private Project findOwned(User user, Long id) {
        return projectRepository.findByIdAndOwnerId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Projeto não encontrado"));
    }

    private ProjectResponse toResponse(Project project) {
        long total = taskRepository.countByProjectId(project.getId());
        long completed = taskRepository.countByProjectIdAndStatus(project.getId(), TaskStatus.CONCLUIDA);
        return ProjectResponse.from(project, total, completed);
    }

    private String clean(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
