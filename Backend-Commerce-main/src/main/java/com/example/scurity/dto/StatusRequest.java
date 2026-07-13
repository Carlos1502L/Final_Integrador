package com.example.scurity.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class StatusRequest {

    @NotBlank(message = "El estado es obligatorio")
    private String status;
}
