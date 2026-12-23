import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import App from "./App";
import { credentialsReceived, loggedOut } from "./app/store/authSlice";
import { store } from "./app/store/store";
import type { UserRole } from "./features/auth/types/auth.types";

vi.mock("./features/departments/api/departmentApi", () => ({
  getDepartments: vi.fn().mockResolvedValue([]),
  createDepartment: vi.fn(),
}));

vi.mock("./features/employees/api/employeeApi", () => ({
  getEmployees: vi.fn().mockResolvedValue([
    {
      id: 42,
      name: "Alex Morgan",
      email: "alex@example.com",
      department: "Engineering",
      role: "EMPLOYEE",
    },
  ]),
  getEmployeeById: vi.fn().mockResolvedValue({
    id: 42,
    name: "Alex Morgan",
    email: "alex@example.com",
    department: "Engineering",
    role: "EMPLOYEE",
  }),
  deleteEmployee: vi.fn(),
  getMyProfile: vi.fn().mockResolvedValue({
    id: 43,
    name: "Admin User",
    email: "admin@example.com",
    department: null,
    role: "ADMIN",
  }),
}));

function renderApplication(path: string, role?: UserRole) {
  store.dispatch(loggedOut());
  if (role) {
    store.dispatch(credentialsReceived({ token: "test-token", role }));
  }
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      </MemoryRouter>
    </Provider>,
  );
}

describe("application routes", () => {
  it("shows the public home page without exposing role workspaces", () => {
    renderApplication("/");

    expect(
      screen.getByRole("heading", {
        name: /your people,\s*all in one place/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "I already have an account" })).toHaveAttribute(
      "href",
      "/login",
    );
    expect(screen.queryByRole("link", { name: "Go to admin" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Go to employee" })).not.toBeInTheDocument();
  });

  it.each([
    ["/login", "Log in to your workspace", undefined],
    ["/register", "Create your account", undefined],
    ["/admin/dashboard", "Admin dashboard", "ADMIN"],
    ["/admin/employees", "Employees", "ADMIN"],
    ["/admin/employees/42", "Employee profile", "ADMIN"],
    ["/admin/departments", "Departments", "ADMIN"],
    ["/employee/dashboard", "Employee dashboard", "EMPLOYEE"],
    ["/employee/employees", "Employees", "EMPLOYEE"],
    ["/employee/employees/42", "Employee profile", "EMPLOYEE"],
    ["/employee/change-password", "Change password", "EMPLOYEE"],
    ["/employee/change-password", "Change password", "ADMIN"],
  ] as const)("loads %s for the appropriate role", async (path, heading, role) => {
    renderApplication(path, role);

    expect(
      await screen.findByRole("heading", { name: heading }, { timeout: 5_000 }),
    ).toBeInTheDocument();
  });

  it("redirects employees away from admin-only routes", async () => {
    renderApplication("/admin/employees", "EMPLOYEE");

    expect(
      await screen.findByRole("heading", { name: "Employee dashboard" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Employees" })).not.toBeInTheDocument();
  });

  it("loads coworker profile details for employees", async () => {
    renderApplication("/employee/employees/42", "EMPLOYEE");

    expect(await screen.findByText("alex@example.com")).toBeInTheDocument();
    expect(screen.getByText("Engineering")).toBeInTheDocument();
    expect(document.querySelector('img[src="/employee-avatar.svg"]')).toBeInTheDocument();
  });

  it("allows admins to open their own profile", async () => {
    renderApplication("/employee/profile", "ADMIN");

    expect(await screen.findByText("admin@example.com")).toBeInTheDocument();
  });

  it("shows employee navigation in the hamburger menu", async () => {
    const user = userEvent.setup();
    renderApplication("/", "EMPLOYEE");

    expect(screen.getByRole("searchbox", { name: "Search employees" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Open navigation menu" }));

    const menu = within(screen.getByRole("dialog", { name: "Workspace navigation" }));
    expect(menu.getByRole("link", { name: "Dashboard" })).toHaveAttribute(
      "href",
      "/employee/dashboard",
    );
    expect(menu.getByRole("link", { name: "Employee management" })).toHaveAttribute(
      "href",
      "/employee/employees",
    );
    expect(menu.getByRole("link", { name: "My profile" })).toHaveAttribute(
      "href",
      "/employee/profile",
    );
    expect(menu.getByRole("link", { name: "Change Password" })).toHaveAttribute(
      "href",
      "/employee/change-password",
    );
    expect(menu.queryByRole("link", { name: "Department management" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go to employee" })).toHaveAttribute(
      "href",
      "/employee/dashboard",
    );
    expect(screen.queryByRole("link", { name: "Go to admin" })).not.toBeInTheDocument();
  });

  it("shows admin navigation in the hamburger menu", async () => {
    const user = userEvent.setup();
    renderApplication("/", "ADMIN");

    await user.click(screen.getByRole("button", { name: "Open navigation menu" }));
    const menu = within(screen.getByRole("dialog", { name: "Workspace navigation" }));
    expect(menu.getByRole("link", { name: "Dashboard" })).toHaveAttribute(
      "href",
      "/admin/dashboard",
    );
    expect(menu.getByRole("link", { name: "Employee management" })).toHaveAttribute(
      "href",
      "/admin/employees",
    );
    expect(menu.getByRole("link", { name: "Department management" })).toHaveAttribute(
      "href",
      "/admin/departments",
    );
    expect(menu.getByRole("link", { name: "Change Password" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go to admin" })).toHaveAttribute(
      "href",
      "/admin/dashboard",
    );
    expect(screen.queryByRole("link", { name: "Go to employee" })).not.toBeInTheDocument();
  });

  it("searches employees from the navbar", async () => {
    const user = userEvent.setup();
    renderApplication("/", "EMPLOYEE");

    await user.type(screen.getByRole("searchbox", { name: "Search employees" }), "alex");
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(await screen.findByText("alex@example.com")).toBeInTheDocument();
    expect(screen.queryByText("No employees match")).not.toBeInTheDocument();
  });

  it("redirects unauthenticated profile visits to login", async () => {
    renderApplication("/employee/profile");

    expect(
      await screen.findByRole("heading", { name: "Log in to your workspace" }),
    ).toBeInTheDocument();
  });
});
