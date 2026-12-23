package com.employee_management.employee_management.Mapper;

import com.employee_management.employee_management.dto.EmployeeResponse;
import com.employee_management.employee_management.entity.Employee;

public class EmployeeResponseMapper {

    public static EmployeeResponse toResponse(Employee employee) {
        return new EmployeeResponse(
                employee.getId(),
                employee.getName(),
                employee.getEmail(),
                employee.getDepartment() != null
                        ? employee.getDepartment().getDepartmentName()
                        : null,
                employee.getRole()
        );
    }
}
