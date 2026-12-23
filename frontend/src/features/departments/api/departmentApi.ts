import { apiClient } from "../../../app/api/apiClient";
import type { CreateDepartmentRequest, Department } from "../types/department.types";

export async function getDepartments(): Promise<Department[]> {
  const { data } = await apiClient.get<Department[]>("/departments");
  return data;
}

export async function createDepartment(request: CreateDepartmentRequest): Promise<Department> {
  const { data } = await apiClient.post<Department>("/departments", request);
  return data;
}
