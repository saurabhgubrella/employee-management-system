import { useState, type FormEvent } from "react";
import type { Department } from "../../departments/types/department.types";
import { useAppDispatch, useAppSelector } from "../../../app/store/hooks";
import {
  departmentChanged,
  emailChanged,
  nameChanged,
  passwordChanged,
} from "../../../app/store/registerFormSlice";
import { registerSchema, type RegisterFormValues } from "../schemas/registerSchema";
import styles from "./RegisterForm.module.scss";

interface RegisterFormProps {
  onValidSubmit: (values: RegisterFormValues) => void;
  isSubmitting?: boolean;
  departments: Department[];
  isDepartmentsLoading: boolean;
  isDepartmentsUnavailable: boolean;
}

export function RegisterForm({
  onValidSubmit,
  isSubmitting = false,
  departments,
  isDepartmentsLoading,
  isDepartmentsUnavailable,
}: RegisterFormProps) {
  const dispatch = useAppDispatch();
  const registerForm = useAppSelector((state) => state.registerForm);
  const [validationErrors, setValidationErrors] = useState<
    Partial<Record<keyof RegisterFormValues, string>>
  >({});

  function clearFieldError(field: keyof RegisterFormValues) {
    setValidationErrors((currentErrors) => ({ ...currentErrors, [field]: undefined }));
  }

  console.log("registerForm", registerForm);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationResult = registerSchema.safeParse(registerForm);
    if (!validationResult.success) {
      const fieldErrors = validationResult.error.flatten().fieldErrors;
      setValidationErrors({
        name: fieldErrors.name?.[0],
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
        departmentId: fieldErrors.departmentId?.[0],
      });
      return;
    }

    setValidationErrors({});
    onValidSubmit(validationResult.data);
  }

  return (
    <form className={styles.form} noValidate onSubmit={onSubmit}>
      <div className={styles.field}>
        <label htmlFor="register-name">Full name</label>
        <input
          autoComplete="name"
          id="register-name"
          placeholder="e.g. Alex Morgan"
          value={registerForm.name}
          onChange={(event) => {
            dispatch(nameChanged(event.target.value));
            clearFieldError("name");
          }}
          aria-invalid={Boolean(validationErrors.name)}
          aria-describedby={validationErrors.name ? "register-name-error" : undefined}
        />
        {validationErrors.name && (
          <span className={styles.error} id="register-name-error" role="alert">
            {validationErrors.name}
          </span>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor="register-email">Email address</label>
        <input
          autoComplete="email"
          id="register-email"
          placeholder="you@company.com"
          type="email"
          value={registerForm.email}
          onChange={(event) => {
            dispatch(emailChanged(event.target.value));
            clearFieldError("email");
          }}
          aria-invalid={Boolean(validationErrors.email)}
          aria-describedby={validationErrors.email ? "register-email-error" : undefined}
        />
        {validationErrors.email && (
          <span className={styles.error} id="register-email-error" role="alert">
            {validationErrors.email}
          </span>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor="register-password">Password</label>
        <input
          autoComplete="new-password"
          id="register-password"
          placeholder="At least 8 characters"
          type="password"
          value={registerForm.password}
          onChange={(event) => {
            dispatch(passwordChanged(event.target.value));
            clearFieldError("password");
          }}
          aria-invalid={Boolean(validationErrors.password)}
          aria-describedby={
            validationErrors.password ? "register-password-error" : "register-password-hint"
          }
        />
        {validationErrors.password ? (
          <span className={styles.error} id="register-password-error" role="alert">
            {validationErrors.password}
          </span>
        ) : (
          <span className={styles.hint} id="register-password-hint">
            Use at least 8 characters.
          </span>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor="register-department">Department</label>
        <select
          disabled={isDepartmentsLoading || isDepartmentsUnavailable}
          id="register-department"
          value={registerForm.departmentId}
          onChange={(event) => {
            dispatch(departmentChanged(Number(event.target.value)));
            clearFieldError("departmentId");
          }}
          aria-invalid={Boolean(validationErrors.departmentId)}
          aria-describedby={validationErrors.departmentId ? "register-department-error" : undefined}
        >
          <option value="0">
            {isDepartmentsLoading
              ? "Loading departments..."
              : isDepartmentsUnavailable
                ? "Departments unavailable"
                : departments.length === 0
                  ? "No departments available"
                  : "Choose your department"}
          </option>
          {departments.map((department) => (
            <option key={department.id} value={department.id}>
              {department.departmentName}
            </option>
          ))}
        </select>
        {validationErrors.departmentId && (
          <span className={styles.error} id="register-department-error" role="alert">
            {validationErrors.departmentId}
          </span>
        )}
      </div>

      <button
        className={styles.submitButton}
        disabled={
          isSubmitting ||
          isDepartmentsLoading ||
          isDepartmentsUnavailable ||
          departments.length === 0
        }
        type="submit"
      >
        {isSubmitting ? "Creating account..." : "Create account"}
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
