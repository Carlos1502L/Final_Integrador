package com.example.scurity.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class OrderRequest {

    @Valid
    @NotEmpty(message = "Debe haber al menos un producto")
    private List<OrderItemRequest> items;

    @NotBlank(message = "La dirección de envío es obligatoria")
    private String shippingAddress;

    @NotBlank(message = "El nombre del destinatario es obligatorio")
    private String recipientName;

    private String notes;
}
