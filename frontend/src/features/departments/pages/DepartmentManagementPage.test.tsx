import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDepartment, getDepartments } from "../api/departmentApi";
import type { Department } from "../types/department.types";
import { DepartmentManagementPage } from "./DepartmentManagementPage";

vi.mock("../api/departmentApi", () => ({
  getDepartments: vi.fn(),
  createDepartment: vi.fn(),
}));

const mockedGetDepartments = vi.mocked(getDepartments);
const mockedCreateDepartment = vi.mocked(createDepartment);

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <DepartmentManagementPage />
    </QueryClientProvider>,
  );
}

describe("DepartmentManagementPage", () => {
  beforeEach(() => {
    mockedGetDepartments.mockReset();
    mockedCreateDepartment.mockReset();
  });

  it("creates a department through the API and refreshes the department list", async () => {
    const user = userEvent.setup();
    const department: Department = {
      id: 12,
      departmentName: "Product",
      description: "Builds the product",
      location: "New York",
    };
    mockedGetDepartments.mockResolvedValueOnce([]).mockResolvedValueOnce([department]);
    mockedCreateDepartment.mockResolvedValue(department);

    renderPage();

    await user.type(screen.getByLabelText("Department name"), " Product ");
    await user.type(screen.getByLabelText("Description (optional)"), " Builds the product ");
    await user.type(screen.getByLabelText("Location (optional)"), " New York ");
    await user.click(screen.getByRole("button", { name: "Add department" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Department added successfully.",
    );
    expect(mockedCreateDepartment.mock.calls[0][0]).toEqual({
      departmentName: "Product",
      description: "Builds the product",
      location: "New York",
    });
    expect(await screen.findByRole("heading", { name: "Product" })).toBeInTheDocument();
  });
});
