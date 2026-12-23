
package com.employee_management.employee_management.Services;

import com.employee_management.employee_management.Exceptions.EmployeeNotFoundException;
import com.employee_management.employee_management.Mapper.EmployeeResponseMapper;
import com.employee_management.employee_management.Security.JwtService;
import com.employee_management.employee_management.dto.*;
import com.employee_management.employee_management.entity.Department;
import com.employee_management.employee_management.entity.Employee;
import com.employee_management.employee_management.entity.Role;
import com.employee_management.employee_management.repository.DepartmentRepository;
import com.employee_management.employee_management.repository.EmployeeRepository;
import com.employee_management.employee_management.Exceptions.InvalidCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.employee_management.employee_management.entity.Role;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class AuthService {

    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final DepartmentRepository departmentRepository;

    public AuthService(
            EmployeeRepository employeeRepository,
            PasswordEncoder passwordEncoder , JwtService jwtService , DepartmentRepository departmentRepository) {
        this.employeeRepository = employeeRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.departmentRepository = departmentRepository;
    }



    public EmployeeResponse register(RegisterRequest request) {

        if (employeeRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email is already registered");
        }

        Employee employee = new Employee();

        employee.setName(request.name());
        employee.setEmail(request.email());
        employee.setPassword(passwordEncoder.encode(request.password()));

        if (request.departmentId() != null) {
            Department department = departmentRepository.findById(request.departmentId())
                    .orElseThrow(() -> new RuntimeException("Department not found"));

            employee.setDepartment(department);
        }

        employee.setRole(Role.EMPLOYEE);

        Employee savedEmployee = employeeRepository.save(employee);

        return EmployeeResponseMapper.toResponse(savedEmployee);
    }
    public List<EmployeeResponse> getAllEmployees() {

        return employeeRepository.findAllWithDepartment()
                .stream()
                .map(EmployeeResponseMapper::toResponse)
                .toList();
    }

    public EmployeeResponse getEmployeeById(Long id) {

        Employee employee = employeeRepository.findByIdWithDepartment(id)
                .orElseThrow(() ->
                        new EmployeeNotFoundException(
                                "Employee not found with id: " + id
                        )
                );

        return EmployeeResponseMapper.toResponse(employee);
    }

    public EmployeeResponse updateEmployee(
            Long id,
            UpdateEmployeeRequest request,
            Employee currentUser) {

        Employee existingEmployee = employeeRepository.findById(id)
                .orElseThrow(() ->
                        new EmployeeNotFoundException(
                                "Employee not found with id: " + id
                        )
                );

        // Only ADMIN or the employee themselves can update this profile
        if (currentUser.getRole() != Role.ADMIN &&
                !existingEmployee.getId().equals(currentUser.getId())) {

            throw new AccessDeniedException(
                    "You are not allowed to update another employee's profile"
            );
        }

        existingEmployee.setName(request.name());
        existingEmployee.setEmail(request.email());

        Department department = departmentRepository.findById(request.departmentId())
                .orElseThrow(() ->
                        new RuntimeException("Department not found")
                );

        existingEmployee.setDepartment(department);

        Employee updatedEmployee = employeeRepository.save(existingEmployee);

        return EmployeeResponseMapper.toResponse(updatedEmployee);
    }

    public EmployeeResponse deleteEmployee(Long id) {

        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() ->
                        new EmployeeNotFoundException(
                                "Employee not found with id: " + id
                        )
                );

        EmployeeResponse response = EmployeeResponseMapper.toResponse(employee);

        employeeRepository.delete(employee);

        return response;
    }

    public LoginResponse login(LoginRequest request) {

        Employee employee = employeeRepository.findByEmail(request.email())
                .orElseThrow(() ->
                        new InvalidCredentialsException("Invalid email or password")
                );

        boolean passwordMatches = passwordEncoder.matches(
                request.password(),
                employee.getPassword()
        );

        if (!passwordMatches) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        String token = jwtService.generateToken(employee);

        return new LoginResponse(token, "Login successful", employee.getRole());
    }

    public EmployeeResponse getMyProfile(Employee currentUser) {

        Employee employee = employeeRepository
                .findByIdWithDepartment(currentUser.getId())
                .orElseThrow(() ->
                        new EmployeeNotFoundException(
                                "Employee not found with id: " + currentUser.getId()
                        )
                );

        return EmployeeResponseMapper.toResponse(employee);
    }

    public void changePassword(
            Employee currentUser,
            ChangePasswordRequest request) {

        // Verify the current password
        if (!passwordEncoder.matches(
                request.currentPassword(),
                currentUser.getPassword())) {

            throw new InvalidCredentialsException(
                    "Current password is incorrect"
            );
        }

        // Encrypt and save the new password
        currentUser.setPassword(
                passwordEncoder.encode(request.newPassword())
        );

        employeeRepository.save(currentUser);
    }

    @Transactional
    public EmployeeResponse assignDepartment(
            Long employeeId,
            AssignDepartmentRequest request) {

        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() ->
                        new EmployeeNotFoundException(
                                "Employee not found with id: " + employeeId
                        ));

        Department department = departmentRepository.findById(
                        request.departmentId())
                .orElseThrow(() ->
                        new RuntimeException("Department not found"));

        employee.setDepartment(department);

        Employee updatedEmployee = employeeRepository.save(employee);

        return EmployeeResponseMapper.toResponse(updatedEmployee);
    }
}
