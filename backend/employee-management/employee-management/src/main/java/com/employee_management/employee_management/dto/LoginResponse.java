package com.employee_management.employee_management.dto;

import com.employee_management.employee_management.entity.Role;

public record LoginResponse(
        String token,
        String message,
        Role role
) {}
