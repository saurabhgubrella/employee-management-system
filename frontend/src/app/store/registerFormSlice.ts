import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface RegisterFormState {
  name: string;
  email: string;
  password: string;
  departmentId: number;
}

const initialState: RegisterFormState = {
  name: "",
  email: "",
  password: "",
  departmentId: 0,
};

const registerFormSlice = createSlice({
  name: "registerForm",
  initialState,
  reducers: {
    nameChanged: (state, action: PayloadAction<string>) => {
      state.name = action.payload;
    },
    emailChanged: (state, action: PayloadAction<string>) => {
      state.email = action.payload;
    },
    passwordChanged: (state, action: PayloadAction<string>) => {
      state.password = action.payload;
    },
    departmentChanged: (state, action: PayloadAction<number>) => {
      state.departmentId = action.payload;
    },
    registerFormCleared: () => initialState,
  },
});

export const {
  nameChanged,
  emailChanged,
  passwordChanged,
  departmentChanged,
  registerFormCleared,
} = registerFormSlice.actions;
export const registerFormReducer = registerFormSlice.reducer;
