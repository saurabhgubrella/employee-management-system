import { apiClient } from "../../../app/api/apiClient";
import type {
  AssignDepartmentRequest,
  EmployeeProfile,
  EmployeeRecord,
} from "../types/employee.types";

export async function getMyProfile(): Promise<EmployeeProfile> {
  const { data } = await apiClient.get<EmployeeProfile>("/auth/me");
  return data;
}

export async function getEmployees(): Promise<EmployeeRecord[]> {
  const { data } = await apiClient.get<EmployeeRecord[]>("/auth/employees");
  return data;
}

export async function getEmployeeById(id: number): Promise<EmployeeRecord> {
  const { data } = await apiClient.get<EmployeeRecord>(`/auth/employees/${id}`);
  return data;
}

export async function deleteEmployee(id: number): Promise<EmployeeRecord> {
  const { data } = await apiClient.delete<EmployeeRecord>(`/auth/employees/${id}`);
  return data;
}

export async function assignEmployeeDepartment(
  employeeId: number,
  request: AssignDepartmentRequest,
): Promise<EmployeeRecord> {
  const { data } = await apiClient.patch<EmployeeRecord>(
    `/auth/employees/${employeeId}/department`,
    request,
  );
  return data;
}
