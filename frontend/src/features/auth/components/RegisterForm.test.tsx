import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { registerFormCleared } from "../../../app/store/registerFormSlice";
import { store } from "../../../app/store/store";
import type { Department } from "../../departments/types/department.types";
import { RegisterForm } from "./RegisterForm";

const departments: Department[] = [
  {
    id: 3,
    departmentName: "Finance",
    description: null,
    location: null,
  },
];

describe("RegisterForm", () => {
  beforeEach(() => {
    store.dispatch(registerFormCleared());
  });

  it("submits the selected department as a number", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <Provider store={store}>
        <RegisterForm
          departments={departments}
          isDepartmentsLoading={false}
          isDepartmentsUnavailable={false}
          onValidSubmit={onSubmit}
        />
      </Provider>,
    );

    await user.type(screen.getByLabelText("Full name"), "Alex Morgan");
    await user.type(screen.getByLabelText("Email address"), "alex@example.com");
    await user.type(screen.getByLabelText("Password"), "securepass123");
    await user.selectOptions(screen.getByLabelText("Department"), "3");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(onSubmit.mock.calls[0][0]).toEqual({
      name: "Alex Morgan",
      email: "alex@example.com",
      password: "securepass123",
      departmentId: 3,
    });
    expect(typeof onSubmit.mock.calls[0][0].departmentId).toBe("number");
  });

  it("shows validation errors and does not submit invalid values", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <Provider store={store}>
        <RegisterForm
          departments={departments}
          isDepartmentsLoading={false}
          isDepartmentsUnavailable={false}
          onValidSubmit={onSubmit}
        />
      </Provider>,
    );
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(await screen.findByText("Enter your name")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid email address")).toBeInTheDocument();
    expect(screen.getByText("Use at least 8 characters")).toBeInTheDocument();
    expect(screen.getByText("Select a department")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
