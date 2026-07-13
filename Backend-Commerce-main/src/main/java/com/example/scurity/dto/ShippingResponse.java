package com.example.scurity.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ShippingResponse {

    private Long id;
    private Long orderId;
    private String address;
    private String recipientName;
    private String status;
    private String updatedBy;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
