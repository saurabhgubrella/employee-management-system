package com.employee_management.employee_management.dto;

public record UpdateEmployeeRequest(
        String name,
        String email,
        Long departmentId
) {}
