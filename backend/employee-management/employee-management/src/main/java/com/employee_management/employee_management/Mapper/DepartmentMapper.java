package com.employee_management.employee_management.Mapper;


import com.employee_management.employee_management.dto.DepartmentResponseDTO;
import com.employee_management.employee_management.dto.CreateDepartmentRequest;
import com.employee_management.employee_management.entity.Department;

public class DepartmentMapper {

    public static Department toEntity(CreateDepartmentRequest request) {

        Department department = new Department();

        department.setDepartmentName(request.departmentName());
        department.setDescription(request.description());
        department.setLocation(request.location());

        return department;
    }

    public static DepartmentResponseDTO toResponse(Department department) {

        return new DepartmentResponseDTO(
                department.getId(),
                department.getDepartmentName(),
                department.getDescription(),
                department.getLocation()
        );
    }
}
