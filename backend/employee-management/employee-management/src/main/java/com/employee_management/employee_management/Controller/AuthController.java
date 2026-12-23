
package com.employee_management.employee_management.Controller;

import com.employee_management.employee_management.dto.*;
import com.employee_management.employee_management.Services.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import com.employee_management.employee_management.entity.Employee;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

    @RestController
    @RequestMapping("/api/auth")
    public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {

        this.authService = authService;
    }

        @PostMapping("/register")
        @ResponseStatus(HttpStatus.CREATED)
        public EmployeeResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
        }

        @GetMapping("/employees")
        public List<EmployeeResponse> getAllEmployees() {
            return authService.getAllEmployees();
        }

        @GetMapping("/employees/{id}")
        public EmployeeResponse getEmployeeById(@PathVariable Long id) {

            return authService.getEmployeeById(id);
        }
        @PutMapping("/employee/{id}")
        public EmployeeResponse updateEmployee(
                @PathVariable Long id,
                @RequestBody UpdateEmployeeRequest request,
                @AuthenticationPrincipal Employee currentUser) {

            return authService.updateEmployee(id, request, currentUser);
        }

        @DeleteMapping("/employees/{id}")
        public EmployeeResponse deleteEmployee(@PathVariable Long id) {
            return authService.deleteEmployee(id);
        }

        @PostMapping("/login")
        public LoginResponse login(@RequestBody LoginRequest request) {
            return authService.login(request);
        }

        @GetMapping("/me")
        public EmployeeResponse getMyProfile(
                @AuthenticationPrincipal Employee currentUser) {

            System.out.println("ME ENDPOINT REACHED");

            System.out.println("Current User: " + currentUser);

            return authService.getMyProfile(currentUser);
        }

        @PutMapping("/change-password")
        public ResponseEntity<String> changePassword(
                @AuthenticationPrincipal Employee currentUser,
                @Valid @RequestBody ChangePasswordRequest request) {

            System.out.println("Current user: " + currentUser);
            System.out.println("Current user ID: " +
                    (currentUser != null ? currentUser.getId() : null));

            authService.changePassword(currentUser, request);
            System.out.println("Current user: " + currentUser);
            System.out.println("Current user ID: " +
                    (currentUser != null ? currentUser.getId() : null));
            return ResponseEntity.ok("Password changed successfully");
        }

        @PatchMapping("/employees/{employeeId}/department")
        public ResponseEntity<EmployeeResponse> assignDepartment(
                @PathVariable Long employeeId,
                @Valid @RequestBody AssignDepartmentRequest request) {

            EmployeeResponse response =
                    authService.assignDepartment(employeeId, request);

            return ResponseEntity.ok(response);
        }

}
