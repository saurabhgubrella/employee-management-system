import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../App";
import { loggedOut } from "../../../app/store/authSlice";
import { store } from "../../../app/store/store";
import { login } from "../api/authApi";

vi.mock("../api/authApi", () => ({
  login: vi.fn(),
}));

const mockedLogin = vi.mocked(login);

describe("login flow", () => {
  beforeEach(() => {
    sessionStorage.clear();
    store.dispatch(loggedOut());
    mockedLogin.mockReset();
  });

  it("saves the returned token and navigates to the home page", async () => {
    const user = userEvent.setup();
    mockedLogin.mockResolvedValue({
      token: "test-token",
      message: "Login successful",
      role: "EMPLOYEE",
    });

    const queryClient = new QueryClient();
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/login"]}>
          <QueryClientProvider client={queryClient}>
            <App />
          </QueryClientProvider>
        </MemoryRouter>
      </Provider>,
    );

    await user.type(
      await screen.findByLabelText("Email address", {}, { timeout: 5_000 }),
      "alex@example.com",
    );
    await user.type(
      await screen.findByLabelText("Password", {}, { timeout: 5_000 }),
      "my-password",
    );
    await user.click(screen.getByRole("button", { name: /^log in/i }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
    });
    expect(await screen.findByRole("heading", { name: "Employee dashboard" })).toBeInTheDocument();
    expect(mockedLogin.mock.calls[0][0]).toEqual({
      email: "alex@example.com",
      password: "my-password",
    });
    expect(store.getState().auth.token).toBe("test-token");
    expect(store.getState().auth.role).toBe("EMPLOYEE");
    expect(sessionStorage.getItem("peoplepilot-auth-role")).toBe("EMPLOYEE");
  });
});
