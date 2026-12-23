import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../App";
import { credentialsReceived, loggedOut } from "../../../app/store/authSlice";
import { store } from "../../../app/store/store";
import { getMyProfile } from "../api/employeeApi";

vi.mock("../api/employeeApi", () => ({
  getMyProfile: vi.fn(),
}));

const mockedGetMyProfile = vi.mocked(getMyProfile);

describe("employee profile", () => {
  beforeEach(() => {
    sessionStorage.clear();
    store.dispatch(loggedOut());
    mockedGetMyProfile.mockReset();
    mockedGetMyProfile.mockResolvedValue({
      id: 42,
      name: "Alex Morgan",
      email: "alex@example.com",
      department: "Engineering",
    });
  });

  it("opens from the avatar and displays profile data from the API", async () => {
    const user = userEvent.setup();
    store.dispatch(credentialsReceived({ token: "test-token", role: "EMPLOYEE" }));
    const queryClient = new QueryClient();

    const { container } = render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/"]}>
          <QueryClientProvider client={queryClient}>
            <App />
          </QueryClientProvider>
        </MemoryRouter>
      </Provider>,
    );

    expect(
      document.querySelector('a[aria-label="Open your profile"] img[src="/employee-avatar.svg"]'),
    ).toBeInTheDocument();
    await user.click(await screen.findByRole("link", { name: "Open your profile" }));

    expect(await screen.findByRole("heading", { name: "My profile" })).toBeInTheDocument();
    expect(await screen.findByText("alex@example.com")).toBeInTheDocument();
    expect(screen.getByText("Engineering")).toBeInTheDocument();
    expect(container.querySelector('img[src="/employee-avatar.svg"]')).toBeInTheDocument();
    await waitFor(() => expect(mockedGetMyProfile).toHaveBeenCalledTimes(1));
  });
});
