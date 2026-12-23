export interface Department {
  id: number;
  departmentName: string;
  description: string | null;
  location: string | null;
}

export interface CreateDepartmentRequest {
  departmentName: string;
  description: string | null;
  location: string | null;
}
