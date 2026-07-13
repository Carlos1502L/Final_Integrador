package com.example.scurity.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class OrderResponse {

    private Long id;
    private String orderNumber;
    private String userEmail;
    private String userDni;
    private String userName;
    private BigDecimal total;
    private String status;
    private String notes;
    private List<OrderItemResponse> items;
    private ShippingResponse shipping;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
