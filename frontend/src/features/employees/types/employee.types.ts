import type { UserRole } from "../../auth/types/auth.types";

export interface EmployeeProfile {
  id: number;
  name: string;
  email: string;
  department: string | null;
}

export interface EmployeeRecord extends EmployeeProfile {
  role: UserRole;
}

export interface AssignDepartmentRequest {
  departmentId: number;
}
