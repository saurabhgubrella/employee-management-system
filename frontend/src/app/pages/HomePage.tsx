import { Link } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import styles from "./HomePage.module.scss";

const WORKSPACES = [
  {
    title: "Admin workspace",
    description:
      "Manage your people, departments, and the work that keeps your organization moving.",
    link: "/admin/dashboard",
    action: "Go to admin",
    icon: "A",
    role: "ADMIN",
  },
  {
    title: "Employee workspace",
    description: "Find your profile and keep your personal information up to date.",
    link: "/employee/dashboard",
    action: "Go to employee",
    icon: "E",
    role: "EMPLOYEE",
  },
];

export function HomePage() {
  const { token, role } = useAppSelector((state) => state.auth);
  const workspaces = token
    ? WORKSPACES.filter((workspace) => workspace.role === role)
    : [];

  return (
    <div className={styles.home}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>A better way to work together</span>
          <h1>
            Your people,
            <br />
            <span>all in one place.</span>
          </h1>
          <p>
            A simpler home for your team. Keep employee information organized and make everyday
            people management feel effortless.
          </p>
          <div className={styles.heroActions}>
            <Link className={styles.primaryButton} to="/register">
              Get started
              <span aria-hidden="true">→</span>
            </Link>
            <Link className={styles.textButton} to="/login">
              I already have an account
            </Link>
          </div>
          <div className={styles.trustNote}>
            <span className={styles.statusMark} aria-hidden="true">
              ✓
            </span>
            <span>One organized workspace for your whole team</span>
          </div>
        </div>
        <div className={styles.visual} aria-hidden="true">
          <div className={styles.visualTop}>
            <span className={styles.visualIcon}>P</span>
            <span className={styles.visualLabel}>TEAM OVERVIEW</span>
            <span className={styles.onlineMark} />
          </div>
          <div className={styles.visualHeading}>
            <span>Good morning, team</span>
            <span className={styles.visualSubheading}>Everything is in its place.</span>
          </div>
          <div className={styles.visualStats}>
            <div className={styles.statCard}>
              <span className={styles.statIcon}>✳</span>
              <span className={styles.statValue}>People</span>
              <span className={styles.statLabel}>One connected team</span>
            </div>
            <div className={styles.statCard}>
              <span className={`${styles.statIcon} ${styles.altIcon}`}>▦</span>
              <span className={styles.statValue}>Workspaces</span>
              <span className={styles.statLabel}>Everything you need</span>
            </div>
          </div>
          <div className={styles.visualFooter}>
            <div className={styles.avatarStack}>
              <span>J</span>
              <span>M</span>
              <span>A</span>
              <span>+</span>
            </div>
            <span>Your team, working as one</span>
          </div>
        </div>
      </section>

      {workspaces.length > 0 && (
        <section className={styles.workspaces} aria-labelledby="workspace-heading">
          <div className={styles.sectionHeading}>
            <div>
              <span className={styles.eyebrow}>Made for your role</span>
              <h2 id="workspace-heading">Choose your workspace</h2>
            </div>
            <p>Jump straight into the tools you need.</p>
          </div>
          <div className={styles.workspaceGrid}>
            {workspaces.map((workspace) => (
              <article className={styles.workspaceCard} key={workspace.title}>
                <span className={styles.workspaceIcon} aria-hidden="true">
                  {workspace.icon}
                </span>
                <div className={styles.workspaceCopy}>
                  <h3>{workspace.title}</h3>
                  <p>{workspace.description}</p>
                </div>
                <Link className={styles.workspaceLink} to={workspace.link}>
                  {workspace.action}
                  <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
