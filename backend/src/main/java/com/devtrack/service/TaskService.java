package com.devtrack.service;

import com.devtrack.dto.PageResponse;
import com.devtrack.dto.task.TaskFilter;
import com.devtrack.dto.task.TaskRequest;
import com.devtrack.dto.task.TaskResponse;
import com.devtrack.entity.Project;
import com.devtrack.entity.Task;
import com.devtrack.entity.TaskStatus;
import com.devtrack.entity.User;
import com.devtrack.exception.ResourceNotFoundException;
import com.devtrack.repository.ProjectRepository;
import com.devtrack.repository.TaskRepository;
import com.devtrack.repository.TaskSpecifications;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@Transactional(readOnly = true)
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;

    public TaskService(TaskRepository taskRepository, ProjectRepository projectRepository) {
        this.taskRepository = taskRepository;
        this.projectRepository = projectRepository;
    }

    public PageResponse<TaskResponse> search(User user, TaskFilter filter, Pageable pageable) {
        LocalDate today = LocalDate.now();
        var page = taskRepository.findAll(TaskSpecifications.forOwner(user.getId(), filter, today), pageable);
        return PageResponse.from(page.map(task -> TaskResponse.from(task, today)));
    }

    public TaskResponse get(User user, Long id) {
        return toResponse(findOwned(user, id));
    }

    @Transactional
    public TaskResponse create(User user, TaskRequest request) {
        Project project = findOwnedProject(user, request.projectId());

        Task task = new Task(
                request.title().trim(),
                clean(request.description()),
                request.status() != null ? request.status() : TaskStatus.PENDENTE,
                request.priority(),
                request.dueDate(),
                project);

        return toResponse(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse update(User user, Long id, TaskRequest request) {
        Task task = findOwned(user, id);

        if (!task.getProject().getId().equals(request.projectId())) {
            task.setProject(findOwnedProject(user, request.projectId()));
        }
        task.setTitle(request.title().trim());
        task.setDescription(clean(request.description()));
        task.setPriority(request.priority());
        task.setDueDate(request.dueDate());
        if (request.status() != null) {
            task.changeStatus(request.status());
        }

        return toResponse(task);
    }

    @Transactional
    public TaskResponse updateStatus(User user, Long id, TaskStatus status) {
        Task task = findOwned(user, id);
        task.changeStatus(status);
        return toResponse(task);
    }

    @Transactional
    public void delete(User user, Long id) {
        taskRepository.delete(findOwned(user, id));
    }

    // ---- internos ----

    private Task findOwned(User user, Long id) {
        return taskRepository.findByIdAndProjectOwnerId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Tarefa não encontrada"));
    }

    private Project findOwnedProject(User user, Long projectId) {
        return projectRepository.findByIdAndOwnerId(projectId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Projeto não encontrado"));
    }

    private TaskResponse toResponse(Task task) {
        return TaskResponse.from(task, LocalDate.now());
    }

    private String clean(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
