import { Link, useNavigate } from "react-router-dom";
import { getApiErrorMessage } from "../../../app/api/getApiErrorMessage";
import { LoginForm } from "../components/LoginForm";
import { useLogin } from "../hooks/useLogin";
import type { LoginRequest } from "../types/auth.types";
import styles from "./LoginPage.module.scss";

export function LoginPage() {
  const navigate = useNavigate();
  const loginMutation = useLogin();

  function handleLogin(values: LoginRequest) {
    loginMutation.mutate(values, {
      onSuccess: ({ role }) =>
        navigate(role === "ADMIN" ? "/admin/dashboard" : "/employee/dashboard"),
    });
  }

  return (
    <section className={styles.page}>
      <div className={styles.card}>
        <div className={styles.formPanel}>
          <div className={styles.intro}>
            <span className={styles.eyebrow}>Welcome back</span>
            <h1>Log in to your workspace</h1>
            <p>Enter your details to pick up where you left off.</p>
          </div>

          <LoginForm onSubmit={handleLogin} isSubmitting={loginMutation.isPending} />
          {loginMutation.isError && (
            <p className={styles.errorNotice} role="alert">
              {getApiErrorMessage(loginMutation.error, "Unable to log in right now.")}
            </p>
          )}

          <p className={styles.registerPrompt}>
            New to PeoplePilot? <Link to="/register">Create an account</Link>
          </p>
        </div>

        <aside className={styles.sidePanel}>
          <div className={styles.sideBrand}>
            <span className={styles.sideMark}>P</span>
            <span>PeoplePilot</span>
          </div>
          <div className={styles.sideCopy}>
            <span className={styles.sideEyebrow}>Your team, together</span>
            <h2>Good work starts with a connected team.</h2>
            <p>Pick up right where you left off and keep your workday moving.</p>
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
