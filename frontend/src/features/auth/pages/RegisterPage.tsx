import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getApiErrorMessage } from "../../../app/api/getApiErrorMessage";
import { useAppDispatch } from "../../../app/store/hooks";
import { registerFormCleared } from "../../../app/store/registerFormSlice";
import { useDepartments } from "../../departments/hooks/useDepartments";
import { RegisterForm } from "../components/RegisterForm";
import { useRegister } from "../hooks/useRegister";
import type { RegisterFormValues } from "../schemas/registerSchema";
import styles from "./RegisterPage.module.scss";

export function RegisterPage() {
  const dispatch = useAppDispatch();
  const [registeredEmail, setRegisteredEmail] = useState("");
  const departmentsQuery = useDepartments();
  const registerMutation = useRegister();

  useEffect(() => {
    dispatch(registerFormCleared());
    return () => {
      dispatch(registerFormCleared());
    };
  }, [dispatch]);

  function handleRegister(formData: RegisterFormValues) {
    registerMutation.mutate(formData, {
      onSuccess: (employee) => {
        dispatch(registerFormCleared());
        setRegisteredEmail(employee.email);
      },
    });
  }

  return (
    <section className={styles.page}>
      <div className={styles.card}>
        <div className={styles.formPanel}>
          <div className={styles.intro}>
            <span className={styles.eyebrow}>Join your team</span>
            <h1>Create your account</h1>
            <p>Set up your profile to get started with your PeoplePilot workspace.</p>
          </div>

          {registeredEmail ? (
            <div className={styles.successPanel} role="status">
              <span className={styles.successMark} aria-hidden="true">
                ✓
              </span>
              <h2>Account created</h2>
              <p>
                Your account for <strong>{registeredEmail}</strong> is ready.
              </p>
              <Link className={styles.successLink} to="/login">
                Continue to log in
              </Link>
            </div>
          ) : (
            <>
              {departmentsQuery.isError && (
                <div className={styles.errorNotice} role="alert">
                  <span>
                    {getApiErrorMessage(departmentsQuery.error, "Departments could not be loaded.")}
                  </span>
                  <button
                    className={styles.retryButton}
                    onClick={() => void departmentsQuery.refetch()}
                    type="button"
                  >
                    Try again
                  </button>
                </div>
              )}
              {registerMutation.isError && (
                <p className={styles.errorNotice} role="alert">
                  {getApiErrorMessage(
                    registerMutation.error,
                    "Account creation failed. Please try again.",
                  )}
                </p>
              )}
              <RegisterForm
                departments={departmentsQuery.data ?? []}
                isDepartmentsLoading={departmentsQuery.isLoading}
                isDepartmentsUnavailable={departmentsQuery.isError}
                isSubmitting={registerMutation.isPending}
                onValidSubmit={handleRegister}
              />
              <p className={styles.loginPrompt}>
                Already have an account? <Link to="/login">Log in</Link>
              </p>
            </>
          )}
        </div>

        <aside className={styles.sidePanel}>
          <div className={styles.sideBrand}>
            <span className={styles.sideMark}>P</span>
            <span>PeoplePilot</span>
          </div>
          <div className={styles.sideCopy}>
            <span className={styles.sideEyebrow}>Everything starts here</span>
            <h2>A little more connected, every day.</h2>
            <p>Keep your work profile and your team in one thoughtful, easy-to-use space.</p>
          </div>
          <div className={styles.sideDecoration} aria-hidden="true">
            <span className={styles.orbit} />
            <span className={styles.orbitInner} />
            <span className={styles.orbitCore}>P</span>
            <span className={styles.sparkleOne}>✳</span>
            <span className={styles.sparkleTwo}>✦</span>
          </div>
          <span className={styles.sideFooter}>A better way to work together</span>
        </aside>
      </div>
    </section>
  );
}
