import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from "../schemas/changePasswordSchema";
import styles from "./ChangePasswordForm.module.scss";

interface ChangePasswordFormProps {
  onSubmit: (values: ChangePasswordFormValues) => void;
  isSubmitting?: boolean;
}

export function ChangePasswordForm({
  onSubmit,
  isSubmitting = false,
}: ChangePasswordFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
    },
  });

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit(onSubmit)}>
      <div className={styles.field}>
        <label htmlFor="current-password">Current password</label>
        <input
          autoComplete="current-password"
          id="current-password"
          type="password"
          {...register("currentPassword")}
          aria-invalid={Boolean(errors.currentPassword)}
          aria-describedby={errors.currentPassword ? "current-password-error" : undefined}
        />
        {errors.currentPassword && (
          <span className={styles.error} id="current-password-error" role="alert">
            {errors.currentPassword.message}
          </span>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor="new-password">New password</label>
        <input
          autoComplete="new-password"
          id="new-password"
          type="password"
          {...register("newPassword")}
          aria-invalid={Boolean(errors.newPassword)}
          aria-describedby={errors.newPassword ? "new-password-error" : undefined}
        />
        {errors.newPassword && (
          <span className={styles.error} id="new-password-error" role="alert">
            {errors.newPassword.message}
          </span>
        )}
      </div>

      <button className={styles.submitButton} disabled={isSubmitting} type="submit">
        {isSubmitting ? "Changing password..." : "Change password"}
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
