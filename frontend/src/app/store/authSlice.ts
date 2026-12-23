import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { UserRole } from "../../features/auth/types/auth.types";

interface AuthState {
  token: string | null;
  role: UserRole | null;
}

const storedRole = sessionStorage.getItem("peoplepilot-auth-role");

const initialState: AuthState = {
  token: sessionStorage.getItem("peoplepilot-auth-token"),
  role: storedRole === "ADMIN" || storedRole === "EMPLOYEE" ? storedRole : null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    credentialsReceived: (
      state,
      action: PayloadAction<{ token: string; role: UserRole }>,
    ) => {
      state.token = action.payload.token;
      state.role = action.payload.role;
    },
    loggedOut: (state) => {
      state.token = null;
      state.role = null;
    },
  },
});

export const { credentialsReceived, loggedOut } = authSlice.actions;
export const authReducer = authSlice.reducer;
