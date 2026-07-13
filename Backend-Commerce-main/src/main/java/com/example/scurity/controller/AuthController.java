package com.example.scurity.controller;

import com.example.scurity.dto.ApiResponse;
import com.example.scurity.dto.AuthRequest;
import com.example.scurity.dto.AuthResponse;
import com.example.scurity.dto.LoginRequest;
import com.example.scurity.dto.ReniecResponse;
import com.example.scurity.entity.Role;
import com.example.scurity.entity.User;
import com.example.scurity.repository.UserRepository;
import com.example.scurity.service.JwtService;
import com.example.scurity.service.ReniecService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final ReniecService reniecService;

    public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder,
                          JwtService jwtService, AuthenticationManager authenticationManager,
                          ReniecService reniecService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.reniecService = reniecService;
    }

    @PostMapping("/register/client")
    public ResponseEntity<ApiResponse<AuthResponse>> registerClient(@Valid @RequestBody AuthRequest request) {
        return register(request, Role.CLIENTE);
    }

    @PostMapping("/register/operator")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<AuthResponse>> registerOperator(@Valid @RequestBody AuthRequest request) {
        return register(request, Role.OPERADOR);
    }

    @PostMapping("/register/admin")
    public ResponseEntity<ApiResponse<AuthResponse>> registerAdmin(@Valid @RequestBody AuthRequest request) {
        if (userRepository.existsByRole(Role.ADMIN)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Solo un ADMIN existente puede crear nuevos administradores"));
        }
        return register(request, Role.ADMIN);
    }

    private ResponseEntity<ApiResponse<AuthResponse>> register(AuthRequest request, Role role) {
        if (userRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("El email ya está registrado"));
        }

        if (userRepository.existsByDni(request.getDni())) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("El DNI ya está registrado"));
        }

        ReniecResponse reniecData = reniecService.consultarDni(request.getDni());

        User user = new User();
        user.setDni(request.getDni());
        user.setFirstName(reniecData.getFirstName());
        user.setFirstLastName(reniecData.getFirstLastName());
        user.setSecondLastName(reniecData.getSecondLastName());
        user.setName(reniecData.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);

        userRepository.save(user);

        String token = jwtService.generateToken(user.getEmail(), user.getRole().name());

        AuthResponse authResp = new AuthResponse(token, user.getEmail(), user.getDni(),
                user.getFirstName(), user.getFirstLastName(), user.getSecondLastName(),
                user.getName(), user.getRole().name());

        return ResponseEntity.ok(ApiResponse.success("Usuario registrado con éxito", authResp));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        String token = jwtService.generateToken(user.getEmail(), user.getRole().name());

        AuthResponse authResp = new AuthResponse(token, user.getEmail(), user.getDni(),
                user.getFirstName(), user.getFirstLastName(), user.getSecondLastName(),
                user.getName(), user.getRole().name());

        return ResponseEntity.ok(ApiResponse.success(authResp));
    }
}
