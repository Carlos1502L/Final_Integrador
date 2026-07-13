package com.example.scurity.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    private String token;
    private String email;
    private String dni;
    private String firstName;
    private String firstLastName;
    private String secondLastName;
    private String name;
    private String role;
}
