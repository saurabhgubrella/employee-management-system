package com.employee_management.employee_management.dto;

public record CreateDepartmentRequest(
        String departmentName,
        String description,
        String location
) {}
