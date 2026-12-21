package com.employee_management.employee_management.dto;

public record UpdateDepartmentRequest(
        String departmentName,
        String description,
        String location
) {}
