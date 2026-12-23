import { getApiErrorMessage } from "../../../app/api/getApiErrorMessage";
import { ChangePasswordForm } from "../components/ChangePasswordForm";
import { useChangePassword } from "../hooks/useChangePassword";
import type { ChangePasswordFormValues } from "../schemas/changePasswordSchema";
import styles from "./ChangePasswordPage.module.scss";

export function ChangePasswordPage() {
  const changePasswordMutation = useChangePassword();

  function handleChangePassword(values: ChangePasswordFormValues) {
    changePasswordMutation.mutate(values);
  }

  return (
    <section className={styles.page}>
      <div className={styles.card}>
        <p className={styles.eyebrow}>Account security</p>
        <h1>Change password</h1>
        <p className={styles.description}>
          Enter your current password and choose a new password for your account.
        </p>

        {changePasswordMutation.isSuccess ? (
          <div className={styles.successMessage} role="status">
            Your password has been changed successfully.
          </div>
        ) : (
          <>
            {changePasswordMutation.isError && (
              <div className={styles.errorMessage} role="alert">
                {getApiErrorMessage(
                  changePasswordMutation.error,
                  "Your password could not be changed.",
                )}
              </div>
            )}
            <ChangePasswordForm
              isSubmitting={changePasswordMutation.isPending}
              onSubmit={handleChangePassword}
            />
          </>
        )}
      </div>
    </section>
  );
}
