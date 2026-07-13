package com.example.scurity.controller;

import com.example.scurity.dto.ApiResponse;
import com.example.scurity.dto.OrderRequest;
import com.example.scurity.dto.OrderResponse;
import com.example.scurity.dto.StatusRequest;
import com.example.scurity.service.OrderService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {

    private static final Logger log = LoggerFactory.getLogger(OrderController.class);

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR')")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> findAll() {
        log.info("GET /api/v1/orders");
        List<OrderResponse> orders = orderService.findAll();
        return ResponseEntity.ok(ApiResponse.success(orders));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR', 'CLIENTE')")
    public ResponseEntity<ApiResponse<OrderResponse>> create(
            @Valid @RequestBody OrderRequest request,
            Authentication authentication) {
        log.info("POST /api/v1/orders by {}", authentication.getName());
        OrderResponse response = orderService.create(request, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Orden creada exitosamente", response));
    }

    @GetMapping("/{orderNumber}")
    public ResponseEntity<ApiResponse<OrderResponse>> findByOrderNumber(
            @PathVariable String orderNumber,
            Authentication authentication) {
        log.info("GET /api/v1/orders/{}", orderNumber);
        OrderResponse response = orderService.findByOrderNumber(orderNumber, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/by-dni/{dni}")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR', 'CLIENTE')")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> findByUserDni(@PathVariable String dni, Authentication authentication) {
        log.info("GET /api/v1/orders/by-dni/{}", dni);
        List<OrderResponse> orders = orderService.findByUserDni(dni, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success(orders));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'OPERADOR')")
    public ResponseEntity<ApiResponse<OrderResponse>> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusRequest request,
            Authentication authentication) {
        log.info("PUT /api/v1/orders/{}/status -> {}", id, request.getStatus());
        OrderResponse response = orderService.updateStatus(id, request.getStatus(), authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Estado actualizado exitosamente", response));
    }
}
