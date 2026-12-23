import { useMutation, useQueryClient } from "@tanstack/react-query";
import { assignEmployeeDepartment } from "../api/employeeApi";
import type { EmployeeRecord } from "../types/employee.types";

interface AssignEmployeeDepartmentVariables {
  employeeId: number;
  departmentId: number;
}

export function useAssignEmployeeDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ employeeId, departmentId }: AssignEmployeeDepartmentVariables) =>
      assignEmployeeDepartment(employeeId, { departmentId }),
    onSuccess: async (updatedEmployee) => {
      queryClient.setQueryData<EmployeeRecord[]>(["employees", "list"], (current) =>
        current?.map((employee) =>
          employee.id === updatedEmployee.id ? updatedEmployee : employee,
        ),
      );
      queryClient.setQueryData(["employee", "details", updatedEmployee.id], updatedEmployee);
      await queryClient.invalidateQueries({ queryKey: ["employees", "list"] });
    },
  });
}
