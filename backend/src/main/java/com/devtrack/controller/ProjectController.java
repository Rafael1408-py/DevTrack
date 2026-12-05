package com.devtrack.controller;

import com.devtrack.config.OpenApiConfig;
import com.devtrack.dto.PageResponse;
import com.devtrack.dto.project.ProjectRequest;
import com.devtrack.dto.project.ProjectResponse;
import com.devtrack.entity.User;
import com.devtrack.service.ProjectService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/projects")
@Tag(name = "Projetos", description = "CRUD de projetos do usuário autenticado")
@SecurityRequirement(name = OpenApiConfig.SECURITY_SCHEME)
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    @Operation(summary = "Lista os projetos do usuário (paginado, com busca opcional por nome)")
    public PageResponse<ProjectResponse> list(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String search,
            @ParameterObject @PageableDefault(size = 12, sort = "createdAt", direction = Sort.Direction.DESC)
            Pageable pageable) {
        return projectService.list(user, search, pageable);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Busca um projeto pelo id")
    public ProjectResponse get(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return projectService.get(user, id);
    }

    @PostMapping
    @Operation(summary = "Cria um projeto")
    public ResponseEntity<ProjectResponse> create(@AuthenticationPrincipal User user,
                                                  @Valid @RequestBody ProjectRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(projectService.create(user, request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualiza um projeto")
    public ProjectResponse update(@AuthenticationPrincipal User user, @PathVariable Long id,
                                  @Valid @RequestBody ProjectRequest request) {
        return projectService.update(user, id, request);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Exclui um projeto e todas as suas tarefas")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal User user, @PathVariable Long id) {
        projectService.delete(user, id);
        return ResponseEntity.noContent().build();
    }
}
