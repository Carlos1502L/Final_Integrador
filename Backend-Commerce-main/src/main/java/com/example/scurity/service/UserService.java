package com.example.scurity.service;

import com.example.scurity.dto.UpdateRoleRequest;
import com.example.scurity.dto.UserResponse;

import java.util.List;
import java.util.UUID;

public interface UserService {

    List<UserResponse> findAll();

    UserResponse updateRole(UUID userId, UpdateRoleRequest request);
}
