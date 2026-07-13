package com.example.scurity.service.impl;

import com.example.scurity.dto.UpdateRoleRequest;
import com.example.scurity.dto.UserResponse;
import com.example.scurity.entity.Role;
import com.example.scurity.entity.User;
import com.example.scurity.exception.EntityNotFoundException;
import com.example.scurity.repository.UserRepository;
import com.example.scurity.service.UserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class UserServiceImpl implements UserService {

    private static final Logger log = LoggerFactory.getLogger(UserServiceImpl.class);

    private final UserRepository userRepository;

    public UserServiceImpl(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public List<UserResponse> findAll() {
        return userRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public UserResponse updateRole(UUID userId, UpdateRoleRequest request) {
        log.info("Updating role of user {} to {}", userId, request.getRole());

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User", userId.toString()));

        Role newRole;
        try {
            newRole = Role.valueOf(request.getRole().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Rol no válido: " + request.getRole());
        }

        user.setRole(newRole);
        User saved = userRepository.save(user);
        return toResponse(saved);
    }

    private UserResponse toResponse(User user) {
        UserResponse resp = new UserResponse();
        resp.setId(user.getId());
        resp.setDni(user.getDni());
        resp.setName(user.getName());
        resp.setFirstName(user.getFirstName());
        resp.setFirstLastName(user.getFirstLastName());
        resp.setSecondLastName(user.getSecondLastName());
        resp.setEmail(user.getEmail());
        resp.setRole(user.getRole().name());
        resp.setCreatedAt(user.getCreatedAt());
        resp.setUpdatedAt(user.getUpdatedAt());
        return resp;
    }
}
