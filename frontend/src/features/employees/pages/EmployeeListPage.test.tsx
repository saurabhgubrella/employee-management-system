import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { credentialsReceived, loggedOut } from "../../../app/store/authSlice";
import { store } from "../../../app/store/store";
import { getDepartments } from "../../departments/api/departmentApi";
import {
  assignEmployeeDepartment,
  deleteEmployee,
  getEmployeeById,
  getEmployees,
} from "../api/employeeApi";
import type { EmployeeRecord } from "../types/employee.types";
import { EmployeeListPage } from "./EmployeeListPage";

vi.mock("../../departments/api/departmentApi", () => ({
  getDepartments: vi.fn(),
  createDepartment: vi.fn(),
}));

vi.mock("../api/employeeApi", () => ({
  assignEmployeeDepartment: vi.fn(),
  getEmployees: vi.fn(),
  getEmployeeById: vi.fn(),
  deleteEmployee: vi.fn(),
  getMyProfile: vi.fn(),
}));

const mockedGetDepartments = vi.mocked(getDepartments);
const mockedAssignEmployeeDepartment = vi.mocked(assignEmployeeDepartment);
const mockedGetEmployees = vi.mocked(getEmployees);
const mockedGetEmployeeById = vi.mocked(getEmployeeById);
const mockedDeleteEmployee = vi.mocked(deleteEmployee);

const employee: EmployeeRecord = {
  id: 42,
  name: "Alex Morgan",
  email: "alex@example.com",
  department: "Engineering",
  role: "EMPLOYEE",
};

function CurrentPath() {
  const location = useLocation();
  return <output data-testid="current-path">{location.pathname}</output>;
}

function renderPage(role: "ADMIN" | "EMPLOYEE") {
  store.dispatch(loggedOut());
  store.dispatch(credentialsReceived({ token: "test-token", role }));
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter
        initialEntries={[role === "ADMIN" ? "/admin/employees" : "/employee/employees"]}
      >
        <QueryClientProvider client={queryClient}>
          <EmployeeListPage />
          <CurrentPath />
        </QueryClientProvider>
      </MemoryRouter>
    </Provider>,
  );
}

describe("EmployeeListPage", () => {
  beforeEach(() => {
    store.dispatch(loggedOut());
    mockedGetDepartments.mockReset();
    mockedGetDepartments.mockResolvedValue([]);
    mockedAssignEmployeeDepartment.mockReset();
    mockedGetEmployees.mockReset();
    mockedGetEmployeeById.mockReset();
    mockedDeleteEmployee.mockReset();
  });

  it("shows the employee count and admin-only delete action", async () => {
    const user = userEvent.setup();
    mockedGetEmployees.mockResolvedValue([
      employee,
      {
        id: 43,
        name: "Taylor Lee",
        email: "taylor@example.com",
        department: null,
        role: "ADMIN",
      },
    ]);

    renderPage("ADMIN");

    expect(await screen.findByText("Alex Morgan")).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("alex@example.com")).toBeInTheDocument();
    expect(screen.getByText("Engineering")).toBeInTheDocument();
    expect(screen.queryByText("Taylor Lee")).not.toBeInTheDocument();
    expect(screen.queryByText("Not assigned")).not.toBeInTheDocument();
    expect(document.querySelector('img[src="/employee-avatar.svg"]')).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Actions for Alex Morgan" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "View profile" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });

  it("allows employees to open coworkers' profiles without a delete action", async () => {
    const user = userEvent.setup();
    mockedGetEmployees.mockResolvedValue([{ ...employee, department: null }]);

    renderPage("EMPLOYEE");

    await user.click(await screen.findByRole("button", { name: "Actions for Alex Morgan" }));
    expect(screen.getByRole("button", { name: "View profile" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Assign department" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "View profile" }));
    expect(screen.getByTestId("current-path")).toHaveTextContent("/employee/employees/42");
  });

  it("requires confirmation before an admin deletes an employee", async () => {
    const user = userEvent.setup();
    mockedGetEmployees.mockResolvedValueOnce([employee]).mockResolvedValueOnce([]);
    mockedDeleteEmployee.mockResolvedValue(employee);

    renderPage("ADMIN");

    await user.click(await screen.findByRole("button", { name: "Actions for Alex Morgan" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByText(/permanently delete Alex Morgan's account/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Delete employee" }));

    expect(await screen.findByText("No employees have registered yet.")).toBeInTheDocument();
    expect(mockedDeleteEmployee.mock.calls[0][0]).toBe(42);
  });

  it("assigns a department through the admin API for an unassigned employee", async () => {
    const user = userEvent.setup();
    mockedGetEmployees
      .mockResolvedValueOnce([{ ...employee, department: null }])
      .mockResolvedValueOnce([{ ...employee, department: "Product" }]);
    mockedAssignEmployeeDepartment.mockResolvedValue({
      ...employee,
      department: "Product",
    });
    mockedGetDepartments.mockResolvedValue([
      {
        id: 12,
        departmentName: "Product",
        description: "Builds the product",
        location: "Remote",
      },
    ]);

    renderPage("ADMIN");

    expect(await screen.findByText("Not assigned")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Actions for Alex Morgan" }));
    await user.click(screen.getByRole("button", { name: "Assign department" }));

    await user.selectOptions(screen.getByLabelText("Department"), "12");
    await user.click(screen.getByRole("button", { name: "Assign department" }));

    expect(await screen.findByText("Product")).toBeInTheDocument();
    expect(screen.queryByText("Not assigned")).not.toBeInTheDocument();
    expect(mockedAssignEmployeeDepartment).toHaveBeenCalledWith(42, { departmentId: 12 });
  });

  it("shows an API error when department assignment fails", async () => {
    const user = userEvent.setup();
    mockedGetEmployees.mockResolvedValue([{ ...employee, department: null }]);
    mockedGetDepartments.mockResolvedValue([
      {
        id: 12,
        departmentName: "Product",
        description: "Builds the product",
        location: "Remote",
      },
    ]);
    mockedAssignEmployeeDepartment.mockRejectedValue(new Error("Assignment rejected by server."));

    renderPage("ADMIN");

    await user.click(await screen.findByRole("button", { name: "Actions for Alex Morgan" }));
    await user.click(screen.getByRole("button", { name: "Assign department" }));
    await user.selectOptions(screen.getByLabelText("Department"), "12");
    await user.click(screen.getByRole("button", { name: "Assign department" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Assignment rejected by server.");
  });

  it("shows an empty state when there are no registered employees", async () => {
    mockedGetEmployees.mockResolvedValue([]);

    renderPage("EMPLOYEE");

    expect(await screen.findByText("No employees have registered yet.")).toBeInTheDocument();
    expect(screen.getByText("0")).toBeInTheDocument();
  });
});
