export interface LoginRequest {
  email: string;
  password: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface LoginResponse {
  token: string;
  message: string;
  role: UserRole;
}

export type UserRole = "ADMIN" | "EMPLOYEE";

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  departmentId: number;
}

export interface RegistrationResponse {
  id: number;
  name: string;
  email: string;
  department: string | null;
}
