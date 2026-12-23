import { Link } from "react-router-dom";
import { getApiErrorMessage } from "../../../app/api/getApiErrorMessage";
import { useEmployees } from "../../employees/hooks/useEmployees";
import { useDepartments } from "../hooks/useDepartments";
import type { Department } from "../types/department.types";
import styles from "./AdminDashboardPage.module.scss";

interface DepartmentStat extends Department {
  employeeCount: number;
}

export function AdminDashboardPage() {
  const departmentsQuery = useDepartments();
  const employeesQuery = useEmployees();

  const employees = employeesQuery.data?.filter((employee) => employee.role === "EMPLOYEE") ?? [];
  const employeeCounts = new Map<string, number>();

  for (const employee of employees) {
    const departmentName = employee.department?.trim();
    if (departmentName) {
      const key = departmentName.toLowerCase();
      employeeCounts.set(key, (employeeCounts.get(key) ?? 0) + 1);
    }
  }

  const departmentStats: DepartmentStat[] | undefined = departmentsQuery.data?.map(
    (department) => ({
      ...department,
      employeeCount:
        employeeCounts.get(department.departmentName.trim().toLowerCase()) ?? 0,
    }),
  );
  const largestDepartment = departmentStats?.reduce<DepartmentStat | undefined>(
    (largest, department) =>
      !largest || department.employeeCount > largest.employeeCount ? department : largest,
    undefined,
  );
  const unassignedEmployeeCount = employees.filter(
    (employee) => !employee.department?.trim(),
  ).length;
  const queryError = departmentsQuery.error ?? employeesQuery.error;
  const hasError = departmentsQuery.isError || employeesQuery.isError;
  const isLoading =
    !hasError && (departmentsQuery.isPending || employeesQuery.isPending);

  function retryDashboardQueries() {
    void departmentsQuery.refetch();
    void employeesQuery.refetch();
  }

  return (
    <section className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>Admin workspace</p>
          <h1>Admin dashboard</h1>
          <p className={styles.description}>A snapshot of your people and departments.</p>
        </div>
        <div className={styles.quickLinks}>
          <Link to="/admin/employees">View employees</Link>
          <Link to="/admin/departments">Manage departments</Link>
        </div>
      </header>

      {isLoading && (
        <div className={styles.stateCard} role="status">
          Loading dashboard...
        </div>
      )}

      {hasError && (
        <div className={styles.errorCard} role="alert">
          <p>{getApiErrorMessage(queryError, "Dashboard data could not be loaded.")}</p>
          <button
            disabled={departmentsQuery.isFetching || employeesQuery.isFetching}
            onClick={retryDashboardQueries}
            type="button"
          >
            {departmentsQuery.isFetching || employeesQuery.isFetching
              ? "Retrying..."
              : "Try again"}
          </button>
        </div>
      )}

      {!isLoading && !hasError && departmentStats && (
        <>
          <div className={styles.metrics}>
            <article className={styles.metricCard}>
              <span className={styles.metricLabel}>Registered employees</span>
              <strong className={styles.metricValue}>{employees.length}</strong>
              <span className={styles.metricHint}>Employee accounts</span>
            </article>
            <article className={styles.metricCard}>
              <span className={styles.metricLabel}>Departments</span>
              <strong className={styles.metricValue}>{departmentStats.length}</strong>
              <span className={styles.metricHint}>Organization groups</span>
            </article>
            <article className={styles.metricCard}>
              <span className={styles.metricLabel}>Unassigned employees</span>
              <strong className={styles.metricValue}>{unassignedEmployeeCount}</strong>
              <span className={styles.metricHint}>No department selected</span>
            </article>
            <article className={styles.metricCard}>
              <span className={styles.metricLabel}>Largest department</span>
              <strong className={styles.metricValue}>
                {largestDepartment?.departmentName ?? "—"}
              </strong>
              <span className={styles.metricHint}>
                {largestDepartment?.employeeCount ?? 0} employees
              </span>
            </article>
          </div>

          <section className={styles.chartCard} aria-labelledby="department-chart-heading">
            <div className={styles.chartHeading}>
              <div>
                <p className={styles.eyebrow}>Team distribution</p>
                <h2 id="department-chart-heading">Employees by department</h2>
              </div>
              <Link to="/admin/departments">Add a department</Link>
            </div>

            {departmentStats.length === 0 ? (
              <p className={styles.chartEmpty}>Add a department to see team distribution.</p>
            ) : (
              <ul className={styles.chartList}>
                {departmentStats.map((department) => {
                  const barWidth =
                    !largestDepartment || largestDepartment.employeeCount === 0
                      ? 0
                      : (department.employeeCount / largestDepartment.employeeCount) * 100;

                  return (
                    <li className={styles.chartItem} key={department.id}>
                      <div className={styles.chartLabel}>
                        <span>{department.departmentName}</span>
                        <strong>
                          {department.employeeCount}{" "}
                          {department.employeeCount === 1 ? "employee" : "employees"}
                        </strong>
                      </div>
                      <div className={styles.barTrack} aria-hidden="true">
                        <div className={styles.barFill} style={{ width: `${barWidth}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </section>
  );
}
