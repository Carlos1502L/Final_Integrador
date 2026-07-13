package com.example.scurity.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record ProductResponse(
        Long id,
        String name,
        String description,
        BigDecimal price,
        BigDecimal purchasePrice,
        Integer stock,
        String image,
        List<CategoryResponse> categories,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
