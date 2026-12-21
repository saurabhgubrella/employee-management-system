package com.employee_management.employee_management.dto;

public record LoginResponse(
        String token,
        String message
) {}
