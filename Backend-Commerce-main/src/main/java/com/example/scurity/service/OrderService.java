package com.example.scurity.service;

import com.example.scurity.dto.OrderRequest;
import com.example.scurity.dto.OrderResponse;

import java.util.List;

public interface OrderService {

    List<OrderResponse> findAll();

    OrderResponse create(OrderRequest request, String createdByEmail);

    OrderResponse findByOrderNumber(String orderNumber, String userEmail);

    List<OrderResponse> findByUserDni(String dni, String userEmail);

    OrderResponse updateStatus(Long orderId, String newStatus, String updatedByEmail);
}
