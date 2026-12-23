package com.employee_management.employee_management.dto;

import jakarta.validation.constraints.NotNull;

public record AssignDepartmentRequest(

        @NotNull(message = "Department ID is required")
        Long departmentId

) {}
