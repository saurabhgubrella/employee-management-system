import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { changePassword } from "../api/authApi";
import { ChangePasswordPage } from "./ChangePasswordPage";

vi.mock("../api/authApi", () => ({
  changePassword: vi.fn(),
}));

const mockedChangePassword = vi.mocked(changePassword);

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ChangePasswordPage />
    </QueryClientProvider>,
  );
}

describe("ChangePasswordPage", () => {
  beforeEach(() => {
    mockedChangePassword.mockReset();
  });

  it("submits both passwords and shows success after the API accepts the change", async () => {
    const user = userEvent.setup();
    mockedChangePassword.mockResolvedValue();

    renderPage();

    await user.type(screen.getByLabelText("Current password"), "current-password");
    await user.type(screen.getByLabelText("New password"), "new-password-123");
    await user.click(screen.getByRole("button", { name: "Change password" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Your password has been changed successfully.",
    );
    expect(mockedChangePassword.mock.calls[0][0]).toEqual({
      currentPassword: "current-password",
      newPassword: "new-password-123",
    });
  });

  it("validates the current and new password before submitting", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText("New password"), "short");
    await user.click(screen.getByRole("button", { name: "Change password" }));

    expect(await screen.findByText("Enter your current password")).toBeInTheDocument();
    expect(screen.getByText("Use at least 8 characters")).toBeInTheDocument();
    expect(mockedChangePassword).not.toHaveBeenCalled();
  });
});
