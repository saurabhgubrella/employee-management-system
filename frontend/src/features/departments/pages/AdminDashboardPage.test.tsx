import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getDepartments } from "../api/departmentApi";
import type { Department } from "../types/department.types";
import { AdminDashboardPage } from "./AdminDashboardPage";

vi.mock("../api/departmentApi", () => ({
  getDepartments: vi.fn(),
  createDepartment: vi.fn(),
}));

vi.mock("../../employees/api/employeeApi", () => ({
  getEmployees: vi.fn(),
  getEmployeeById: vi.fn(),
  deleteEmployee: vi.fn(),
  getMyProfile: vi.fn(),
}));

import { getEmployees } from "../../employees/api/employeeApi";

const mockedGetDepartments = vi.mocked(getDepartments);
const mockedGetEmployees = vi.mocked(getEmployees);

const departments: Department[] = [
  { id: 1, departmentName: "Engineering", description: null, location: null },
  { id: 2, departmentName: "People", description: null, location: null },
  { id: 3, departmentName: "Sales", description: null, location: null },
];

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <MemoryRouter>
      <QueryClientProvider client={queryClient}>
        <AdminDashboardPage />
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe("AdminDashboardPage", () => {
  beforeEach(() => {
    mockedGetDepartments.mockReset();
    mockedGetEmployees.mockReset();
  });

  it("shows department and employee totals with per-department chart counts", async () => {
    mockedGetDepartments.mockResolvedValue(departments);
    mockedGetEmployees.mockResolvedValue([
      {
        id: 1,
        name: "Alex Morgan",
        email: "alex@example.com",
        department: "Engineering",
        role: "EMPLOYEE",
      },
      {
        id: 2,
        name: "Jordan Lee",
        email: "jordan@example.com",
        department: "Engineering",
        role: "EMPLOYEE",
      },
      {
        id: 3,
        name: "Sam Taylor",
        email: "sam@example.com",
        department: "People",
        role: "EMPLOYEE",
      },
      {
        id: 4,
        name: "Casey Quinn",
        email: "casey@example.com",
        department: null,
        role: "EMPLOYEE",
      },
      {
        id: 5,
        name: "Admin User",
        email: "admin@example.com",
        department: "Sales",
        role: "ADMIN",
      },
    ]);

    renderPage();

    const employeeMetric = await screen.findByText("Registered employees");
    expect(within(employeeMetric.closest("article")!).getByText("4")).toBeInTheDocument();

    const departmentChart = screen.getByRole("region", {
      name: "Employees by department",
    });
    expect(within(departmentChart).getByText("Engineering")).toBeInTheDocument();
    expect(within(departmentChart).getByText("2 employees")).toBeInTheDocument();
    expect(within(departmentChart).getByText("1 employee")).toBeInTheDocument();
    expect(within(departmentChart).getByText("Sales")).toBeInTheDocument();
    expect(within(departmentChart).getByText("0 employees")).toBeInTheDocument();
    expect(screen.getByText("Unassigned employees")).toBeInTheDocument();
  });
});
