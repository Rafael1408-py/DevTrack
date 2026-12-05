package com.devtrack.dto.project;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProjectRequest(
        @NotBlank(message = "O nome do projeto é obrigatório")
        @Size(max = 120, message = "O nome deve ter no máximo 120 caracteres")
        String name,

        @Size(max = 1000, message = "A descrição deve ter no máximo 1000 caracteres")
        String description
) {
}
