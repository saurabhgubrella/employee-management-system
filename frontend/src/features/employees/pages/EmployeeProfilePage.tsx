import { getApiErrorMessage } from "../../../app/api/getApiErrorMessage";
import { useEmployeeProfile } from "../hooks/useEmployeeProfile";
import styles from "./EmployeeProfilePage.module.scss";

export function EmployeeProfilePage() {
  const profileQuery = useEmployeeProfile();

  return (
    <section className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>Your workspace</p>
          <h1>My profile</h1>
        </div>
      </header>

      {profileQuery.isPending && (
        <div className={styles.messageCard} role="status">
          Loading your profile...
        </div>
      )}

      {profileQuery.isError && (
        <div className={styles.errorCard} role="alert">
          <p>{getApiErrorMessage(profileQuery.error, "Your profile could not be loaded.")}</p>
          <button
            disabled={profileQuery.isFetching}
            onClick={() => void profileQuery.refetch()}
            type="button"
          >
            {profileQuery.isFetching ? "Retrying..." : "Try again"}
          </button>
        </div>
      )}

      {profileQuery.data && (
        <article className={styles.profileCard}>
          <div className={styles.profileBanner}>
            <img alt="" className={styles.avatar} src="/employee-avatar.svg" />
            <div>
              <h2>{profileQuery.data.name}</h2>
              <p>Employee profile</p>
            </div>
          </div>

          <dl className={styles.details}>
            <div>
              <dt>Employee ID</dt>
              <dd>{profileQuery.data.id}</dd>
            </div>
            <div>
              <dt>Full name</dt>
              <dd>{profileQuery.data.name}</dd>
            </div>
            <div>
              <dt>Email address</dt>
              <dd>{profileQuery.data.email}</dd>
            </div>
            <div>
              <dt>Department</dt>
              <dd>{profileQuery.data.department ?? "Not assigned"}</dd>
            </div>
          </dl>
        </article>
      )}
    </section>
  );
}
