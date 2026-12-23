import { Link } from "react-router-dom";
import styles from "./RoutePlaceholder.module.scss";

interface RoutePlaceholderProps {
  title: string;
  detail?: string;
}

export function RoutePlaceholder({ title, detail }: RoutePlaceholderProps) {
  return (
    <section className={styles.page}>
      <span className={styles.mark} aria-hidden="true">
        P
      </span>
      <p className={styles.eyebrow}>PeoplePilot workspace</p>
      <h1>{title}</h1>
      <p className={styles.description}>
        This section is ready for its next step. The page experience will be designed here.
      </p>
      {detail && <p className={styles.detail}>{detail}</p>}
      <Link className={styles.homeLink} to="/">
        Back to home
      </Link>
    </section>
  );
}
