import { apiClient } from "../../../app/api/apiClient";
import type {
  ChangePasswordRequest,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegistrationResponse,
} from "../types/auth.types";

export async function login(request: LoginRequest): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>("/auth/login", request);

  if (!data.token?.trim()) {
    throw new Error("The login response did not include an authentication token.");
  }

  if (data.role !== "ADMIN" && data.role !== "EMPLOYEE") {
    throw new Error("The login response did not include a valid user role.");
  }

  return data;
}

export async function changePassword(request: ChangePasswordRequest): Promise<void> {
  await apiClient.put<string>("/auth/change-password", request);
}

export async function register(request: RegisterRequest): Promise<RegistrationResponse> {
  const { data } = await apiClient.post<RegistrationResponse>("/auth/register", request);

  return data;
}
