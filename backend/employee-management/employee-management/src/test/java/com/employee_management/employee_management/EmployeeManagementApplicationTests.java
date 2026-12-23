package com.employee_management.employee_management;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.UUID;

import com.employee_management.employee_management.Services.AuthService;
import com.employee_management.employee_management.dto.AssignDepartmentRequest;
import com.employee_management.employee_management.entity.Department;
import com.employee_management.employee_management.entity.Employee;
import com.employee_management.employee_management.entity.Role;
import com.employee_management.employee_management.repository.DepartmentRepository;
import com.employee_management.employee_management.repository.EmployeeRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
class EmployeeManagementApplicationTests {

	@Autowired
	private EmployeeRepository employeeRepository;

	@Autowired
	private DepartmentRepository departmentRepository;

	@Autowired
	private AuthService authService;

	@Autowired
	private EntityManager entityManager;

	@Test
	void contextLoads() {
	}

	@Test
	@Transactional
	void profileLookupIncludesEmployeesWithoutDepartments() {
		Employee admin = new Employee();
		admin.setName("Admin User");
		admin.setEmail(UUID.randomUUID() + "@example.com");
		admin.setPassword("encoded-password");
		admin.setRole(Role.ADMIN);
		admin.setDepartment(null);
		Employee savedAdmin = employeeRepository.saveAndFlush(admin);

		assertTrue(employeeRepository.findByIdWithDepartment(savedAdmin.getId()).isPresent());
	}

	@Test
	@Transactional
	void assignedDepartmentIsReturnedByFreshEmployeeReads() {
		Department department = new Department();
		department.setDepartmentName("Department " + UUID.randomUUID());
		department.setDescription("Assignment test");
		department.setLocation("Remote");
		Department savedDepartment = departmentRepository.saveAndFlush(department);

		Employee employee = new Employee();
		employee.setName("Assignment Test");
		employee.setEmail(UUID.randomUUID() + "@example.com");
		employee.setPassword("encoded-password");
		employee.setRole(Role.EMPLOYEE);
		Employee savedEmployee = employeeRepository.saveAndFlush(employee);

		authService.assignDepartment(
				savedEmployee.getId(),
				new AssignDepartmentRequest(savedDepartment.getId()));
		entityManager.flush();
		entityManager.clear();

		assertEquals(
				savedDepartment.getDepartmentName(),
				authService.getEmployeeById(savedEmployee.getId()).department());
		assertEquals(
				savedDepartment.getDepartmentName(),
				authService.getAllEmployees().stream()
						.filter(item -> item.id().equals(savedEmployee.getId()))
						.findFirst()
						.orElseThrow()
						.department());
	}

}
