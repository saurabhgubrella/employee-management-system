package com.employee_management.employee_management.Services;

import com.employee_management.employee_management.dto.CreateDepartmentRequest;
import com.employee_management.employee_management.dto.DepartmentResponseDTO;
import com.employee_management.employee_management.dto.UpdateDepartmentRequest;
import com.employee_management.employee_management.entity.Department;
import com.employee_management.employee_management.Mapper.DepartmentMapper;
import com.employee_management.employee_management.repository.DepartmentRepository;
import com.employee_management.employee_management.repository.EmployeeRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;

    public DepartmentService(
            DepartmentRepository departmentRepository,
            EmployeeRepository employeeRepository) {

        this.departmentRepository = departmentRepository;
        this.employeeRepository = employeeRepository;
    }


    // Create Department
    public DepartmentResponseDTO createDepartment(CreateDepartmentRequest request) {

        if (departmentRepository.existsByDepartmentName(request.departmentName())) {
            throw new RuntimeException("Department already exists");
        }

        Department department = DepartmentMapper.toEntity(request);

        Department savedDepartment = departmentRepository.save(department);

        return DepartmentMapper.toResponse(savedDepartment);
    }

    public List<DepartmentResponseDTO> getAllDepartments() {

        List<Department> departments = departmentRepository.findAll();

        return departments.stream()
                .map(DepartmentMapper::toResponse)
                .toList();
    }

    public DepartmentResponseDTO getDepartmentById(Long id) {

        Department department = departmentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Department not found with id: " + id)
                );

        return DepartmentMapper.toResponse(department);
    }

    public DepartmentResponseDTO updateDepartment(
            Long id,
            UpdateDepartmentRequest request) {

        Department department = departmentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Department not found with id: " + id)
                );

        if (!department.getDepartmentName().equalsIgnoreCase(request.departmentName())
                && departmentRepository.existsByDepartmentName(request.departmentName())) {

            throw new RuntimeException("Department name already exists");
        }

        department.setDepartmentName(request.departmentName());
        department.setDescription(request.description());
        department.setLocation(request.location());

        Department updatedDepartment = departmentRepository.save(department);

        return DepartmentMapper.toResponse(updatedDepartment);
    }

    public void deleteDepartment(Long id) {

        Department department = departmentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Department not found with id: " + id)
                );
        if (employeeRepository.existsByDepartment_Id(department.getId())) {
            throw new RuntimeException("Cannot delete department because employees are assigned to it");
        }

        departmentRepository.delete(department);
    }
}
