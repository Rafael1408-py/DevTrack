package com.devtrack.controller;

import com.devtrack.config.OpenApiConfig;
import com.devtrack.dto.PageResponse;
import com.devtrack.dto.task.TaskFilter;
import com.devtrack.dto.task.TaskRequest;
import com.devtrack.dto.task.TaskResponse;
import com.devtrack.dto.task.TaskStatusRequest;
import com.devtrack.entity.TaskPriority;
import com.devtrack.entity.TaskStatus;
import com.devtrack.entity.User;
import com.devtrack.service.TaskService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/tasks")
@Tag(name = "Tarefas", description = "CRUD, filtros e busca de tarefas do usuário autenticado")
@SecurityRequirement(name = OpenApiConfig.SECURITY_SCHEME)
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    @Operation(summary = "Lista tarefas com filtros combináveis, busca por título, paginação e ordenação")
    public PageResponse<TaskResponse> search(
            @AuthenticationPrincipal User user,
            @Parameter(description = "Filtra por projeto") @RequestParam(required = false) Long projectId,
            @Parameter(description = "PENDENTE, EM_ANDAMENTO ou CONCLUIDA") @RequestParam(required = false) TaskStatus status,
            @Parameter(description = "BAIXA, MEDIA ou ALTA") @RequestParam(required = false) TaskPriority priority,
            @Parameter(description = "Prazo a partir de (yyyy-MM-dd)")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dueFrom,
            @Parameter(description = "Prazo até (yyyy-MM-dd)")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dueTo,
            @Parameter(description = "true = somente tarefas atrasadas") @RequestParam(required = false) Boolean overdue,
            @Parameter(description = "Busca por trecho do título") @RequestParam(required = false) String search,
            @ParameterObject @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC)
            Pageable pageable) {
        TaskFilter filter = new TaskFilter(projectId, status, priority, dueFrom, dueTo, overdue, search);
        return taskService.search(user, filter, pageable);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Busca uma tarefa pelo id")
    public TaskResponse get(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return taskService.get(user, id);
    }

    @PostMapping
    @Operation(summary = "Cria uma tarefa em um projeto do usuário")
    public ResponseEntity<TaskResponse> create(@AuthenticationPrincipal User user,
                                               @Valid @RequestBody TaskRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(taskService.create(user, request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualiza todos os dados de uma tarefa")
    public TaskResponse update(@AuthenticationPrincipal User user, @PathVariable Long id,
                               @Valid @RequestBody TaskRequest request) {
        return taskService.update(user, id, request);
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Altera somente o status da tarefa")
    public TaskResponse updateStatus(@AuthenticationPrincipal User user, @PathVariable Long id,
                                     @Valid @RequestBody TaskStatusRequest request) {
        return taskService.updateStatus(user, id, request.status());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Exclui uma tarefa")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal User user, @PathVariable Long id) {
        taskService.delete(user, id);
        return ResponseEntity.noContent().build();
    }
}
