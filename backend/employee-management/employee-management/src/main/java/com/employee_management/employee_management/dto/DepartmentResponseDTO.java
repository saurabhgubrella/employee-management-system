package com.employee_management.employee_management.dto;

public record DepartmentResponseDTO(
        Long id,
        String departmentName,
        String description,
        String location
) {}
