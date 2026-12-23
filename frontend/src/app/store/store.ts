import { configureStore } from "@reduxjs/toolkit";
import { authReducer } from "./authSlice";
import { registerFormReducer } from "./registerFormSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    registerForm: registerFormReducer,
  },
});

let previousCredentials = store.getState().auth;

store.subscribe(() => {
  const { token, role } = store.getState().auth;
  if (token === previousCredentials.token && role === previousCredentials.role) {
    return;
  }

  previousCredentials = { token, role };
  if (token) {
    sessionStorage.setItem("peoplepilot-auth-token", token);
    if (role) {
      sessionStorage.setItem("peoplepilot-auth-role", role);
    } else {
      sessionStorage.removeItem("peoplepilot-auth-role");
    }
  } else {
    sessionStorage.removeItem("peoplepilot-auth-token");
    sessionStorage.removeItem("peoplepilot-auth-role");
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
