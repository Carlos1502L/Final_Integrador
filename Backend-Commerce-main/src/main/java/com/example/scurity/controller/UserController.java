package com.example.scurity.controller;

import com.example.scurity.dto.ApiResponse;
import com.example.scurity.dto.UpdateRoleRequest;
import com.example.scurity.dto.UserResponse;
import com.example.scurity.service.UserService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    private static final Logger log = LoggerFactory.getLogger(UserController.class);

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<UserResponse>>> findAll() {
        log.info("GET /api/v1/users");
        List<UserResponse> users = userService.findAll();
        return ResponseEntity.ok(ApiResponse.success(users));
    }

    @PutMapping("/{id}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserResponse>> updateRole(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateRoleRequest request) {
        log.info("PUT /api/v1/users/{}/role -> {}", id, request.getRole());
        UserResponse response = userService.updateRole(id, request);
        return ResponseEntity.ok(ApiResponse.success("Rol actualizado exitosamente", response));
    }
}
