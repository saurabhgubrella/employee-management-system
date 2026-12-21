package com.employee_management.employee_management.dto;

public record EmployeeResponse(
        Long id,
        String name,
        String email,
        String department
) {}
