import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../App";
import { registerFormCleared } from "../../../app/store/registerFormSlice";
import { store } from "../../../app/store/store";
import { register } from "../api/authApi";
import { getDepartments } from "../../departments/api/departmentApi";

vi.mock("../api/authApi", () => ({
  login: vi.fn(),
  register: vi.fn(),
}));

vi.mock("../../departments/api/departmentApi", () => ({
  getDepartments: vi.fn(),
}));

const mockedRegister = vi.mocked(register);
const mockedGetDepartments = vi.mocked(getDepartments);

describe("registration flow", () => {
  beforeEach(() => {
    mockedRegister.mockReset();
    mockedGetDepartments.mockReset();
    store.dispatch(registerFormCleared());
    mockedGetDepartments.mockResolvedValue([
      {
        id: 42,
        departmentName: "Engineering",
        description: "Builds products",
        location: "Remote",
      },
    ]);
  });

  it("loads department IDs and submits the selected ID as a number", async () => {
    const user = userEvent.setup();
    mockedRegister.mockResolvedValue({
      id: 7,
      name: "Alex Morgan",
      email: "alex@example.com",
      department: "Engineering",
    });

    const queryClient = new QueryClient();
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/register"]}>
          <QueryClientProvider client={queryClient}>
            <App />
          </QueryClientProvider>
        </MemoryRouter>
      </Provider>,
    );

    await user.type(
      await screen.findByLabelText("Full name", {}, { timeout: 5_000 }),
      "Alex Morgan",
    );
    await user.type(screen.getByLabelText("Email address"), "alex@example.com");
    await user.type(screen.getByLabelText("Password"), "securepass123");
    await user.selectOptions(screen.getByLabelText("Department"), "42");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Account created" })).toBeInTheDocument();
    });
    expect(mockedRegister.mock.calls[0][0]).toEqual({
      name: "Alex Morgan",
      email: "alex@example.com",
      password: "securepass123",
      departmentId: 42,
    });
    expect(typeof mockedRegister.mock.calls[0][0].departmentId).toBe("number");
    expect(mockedGetDepartments).toHaveBeenCalledTimes(1);
  });
});
