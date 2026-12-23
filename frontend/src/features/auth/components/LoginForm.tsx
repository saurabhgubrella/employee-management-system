import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { loginSchema, type LoginFormValues } from "../schemas/loginSchema";
import styles from "./LoginForm.module.scss";

interface LoginFormProps {
  onSubmit: (values: LoginFormValues) => void;
  isSubmitting?: boolean;
}

export function LoginForm({ onSubmit, isSubmitting = false }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit(onSubmit)}>
      <div className={styles.field}>
        <label htmlFor="login-email">Email address</label>
        <input
          autoComplete="email"
          id="login-email"
          placeholder="you@company.com"
          type="email"
          {...register("email")}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "login-email-error" : undefined}
        />
        {errors.email && (
          <span className={styles.error} id="login-email-error" role="alert">
            {errors.email.message}
          </span>
        )}
      </div>

      <div className={styles.field}>
        <div className={styles.passwordLabel}>
          <label htmlFor="login-password">Password</label>
        </div>
        <div className={styles.passwordInput}>
          <input
            autoComplete="current-password"
            id="login-password"
            placeholder="Enter your password"
            type={showPassword ? "text" : "password"}
            {...register("password")}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "login-password-error" : undefined}
          />
          <button
            aria-label={showPassword ? "Hide password" : "Show password"}
            className={styles.visibilityButton}
            onClick={() => setShowPassword((visible) => !visible)}
            type="button"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        {errors.password && (
          <span className={styles.error} id="login-password-error" role="alert">
            {errors.password.message}
          </span>
        )}
      </div>

      <button className={styles.submitButton} disabled={isSubmitting} type="submit">
        {isSubmitting ? "Logging in..." : "Log in"}
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
