package com.employee_management.employee_management.dto;

import com.employee_management.employee_management.entity.Role;

public record EmployeeResponse(
        Long id,
        String name,
        String email,
        String department,
        Role role
) {}
