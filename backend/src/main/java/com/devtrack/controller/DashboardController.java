package com.devtrack.controller;

import com.devtrack.config.OpenApiConfig;
import com.devtrack.dto.dashboard.DashboardResponse;
import com.devtrack.entity.User;
import com.devtrack.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@Tag(name = "Dashboard", description = "Estatísticas de projetos e tarefas")
@SecurityRequirement(name = OpenApiConfig.SECURITY_SCHEME)
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    @Operation(summary = "Resumo geral: totais, status, prioridades, atrasos e progresso por projeto")
    public DashboardResponse dashboard(@AuthenticationPrincipal User user) {
        return dashboardService.build(user);
    }
}
