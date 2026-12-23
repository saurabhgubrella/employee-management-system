
package com.employee_management.employee_management.repository;

import com.employee_management.employee_management.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    Optional<Employee> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByDepartment_Id(Long departmentId);

    @Query("""
    SELECT e FROM Employee e
    LEFT JOIN FETCH e.department
""")
    List<Employee> findAllWithDepartment();

    @Query("""
    SELECT e FROM Employee e
    LEFT JOIN FETCH e.department
    WHERE e.id = :id
""")
    Optional<Employee> findByIdWithDepartment(@Param("id") Long id);

}
