import { Link, useParams } from "react-router-dom";
import { getApiErrorMessage } from "../../../app/api/getApiErrorMessage";
import { useAppSelector } from "../../../app/store/hooks";
import { useEmployeeDetails } from "../hooks/useEmployeeDetails";
import styles from "./EmployeeDetailsPage.module.scss";

export function EmployeeDetailsPage() {
  const { id } = useParams();
  const numericId = Number(id);
  const employeeId =
    id && Number.isSafeInteger(numericId) && numericId > 0 ? numericId : undefined;
  const employeeQuery = useEmployeeDetails(employeeId);
  const role = useAppSelector((state) => state.auth.role);
  const employeeListPath =
    role === "ADMIN" ? "/admin/employees" : "/employee/employees";

  return (
    <section className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>Employee directory</p>
          <h1>Employee profile</h1>
        </div>
        <Link className={styles.backLink} to={employeeListPath}>
          Back to employees
        </Link>
      </header>

      {employeeId === undefined && (
        <div className={styles.messageCard} role="alert">
          The employee ID is invalid.
        </div>
      )}

      {employeeId !== undefined && employeeQuery.isPending && (
        <div className={styles.messageCard} role="status">
          Loading employee profile...
        </div>
      )}

      {employeeQuery.isError && (
        <div className={styles.errorCard} role="alert">
          <p>
            {getApiErrorMessage(employeeQuery.error, "The employee profile could not be loaded.")}
          </p>
          <button
            disabled={employeeQuery.isFetching}
            onClick={() => void employeeQuery.refetch()}
            type="button"
          >
            {employeeQuery.isFetching ? "Retrying..." : "Try again"}
          </button>
        </div>
      )}

      {employeeQuery.data && (
        <article className={styles.profileCard}>
          <div className={styles.profileBanner}>
            <img alt="" className={styles.avatar} src="/employee-avatar.svg" />
            <div>
              <h2>{employeeQuery.data.name}</h2>
              <p>{employeeQuery.data.role === "ADMIN" ? "Administrator" : "Employee"}</p>
            </div>
          </div>

          <dl className={styles.details}>
            <div>
              <dt>Employee ID</dt>
              <dd>{employeeQuery.data.id}</dd>
            </div>
            <div>
              <dt>Full name</dt>
              <dd>{employeeQuery.data.name}</dd>
            </div>
            <div>
              <dt>Email address</dt>
              <dd>{employeeQuery.data.email}</dd>
            </div>
            <div>
              <dt>Department</dt>
              <dd>{employeeQuery.data.department ?? "Not assigned"}</dd>
            </div>
          </dl>
        </article>
      )}
    </section>
  );
}
