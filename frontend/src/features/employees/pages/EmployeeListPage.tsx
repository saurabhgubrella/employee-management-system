import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getApiErrorMessage } from "../../../app/api/getApiErrorMessage";
import { useAppSelector } from "../../../app/store/hooks";
import { useDepartments } from "../../departments/hooks/useDepartments";
import { useAssignEmployeeDepartment } from "../hooks/useAssignEmployeeDepartment";
import { useDeleteEmployee } from "../hooks/useDeleteEmployee";
import { useEmployees } from "../hooks/useEmployees";
import type { EmployeeRecord } from "../types/employee.types";
import styles from "./EmployeeListPage.module.scss";

export function EmployeeListPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const role = useAppSelector((state) => state.auth.role);
  const employeesQuery = useEmployees();
  const departmentsQuery = useDepartments();
  const employees = employeesQuery.data?.filter((employee) => employee.role === "EMPLOYEE");
  const searchTerm = (searchParams.get("search") ?? "").trim().toLowerCase();
  const filteredEmployees = employees?.filter((employee) =>
    [employee.name, employee.email, employee.department ?? ""].some((value) =>
      value.toLowerCase().includes(searchTerm),
    ),
  );
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeRecord | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [assigningDepartment, setAssigningDepartment] = useState(false);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState("");
  const assignMutation = useAssignEmployeeDepartment();
  const deleteMutation = useDeleteEmployee();
  const employeePathPrefix = role === "ADMIN" ? "/admin/employees" : "/employee/employees";

  function closeActions() {
    if (deleteMutation.isPending || assignMutation.isPending) {
      return;
    }

    setSelectedEmployee(null);
    setConfirmingDelete(false);
    setAssigningDepartment(false);
    setSelectedDepartmentId("");
    assignMutation.reset();
    deleteMutation.reset();
  }

  function handleAssignDepartment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const department = departmentsQuery.data?.find(
      (item) => String(item.id) === selectedDepartmentId,
    );
    if (!selectedEmployee || !department) {
      return;
    }

    assignMutation.mutate(
      {
        employeeId: selectedEmployee.id,
        departmentId: department.id,
      },
      {
        onSuccess: () => {
          setSelectedEmployee(null);
          setAssigningDepartment(false);
          setSelectedDepartmentId("");
        },
      },
    );
  }

  function handleDelete() {
    if (!selectedEmployee) {
      return;
    }

    deleteMutation.mutate(selectedEmployee.id, {
      onSuccess: () => {
        setSelectedEmployee(null);
        setConfirmingDelete(false);
      },
    });
  }

  return (
    <section className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>
            {role === "ADMIN" ? "Admin workspace" : "Employee workspace"}
          </p>
          <h1>Employees</h1>
          <p className={styles.description}>Registered employees across your organization.</p>
        </div>
        <div className={styles.countCard} aria-live="polite">
          <span className={styles.countValue}>{employees ? employees.length : "—"}</span>
          <span className={styles.countLabel}>Registered employees</span>
        </div>
      </header>

      {employeesQuery.isPending && (
        <div className={styles.messageCard} role="status">
          Loading employees...
        </div>
      )}

      {employeesQuery.isError && (
        <div className={styles.errorCard} role="alert">
          <p>{getApiErrorMessage(employeesQuery.error, "Employees could not be loaded.")}</p>
          <button
            disabled={employeesQuery.isFetching}
            onClick={() => void employeesQuery.refetch()}
            type="button"
          >
            {employeesQuery.isFetching ? "Retrying..." : "Try again"}
          </button>
        </div>
      )}

      {employees?.length === 0 && (
        <div className={styles.messageCard}>No employees have registered yet.</div>
      )}

      {employees && employees.length > 0 && filteredEmployees?.length === 0 && (
        <div className={styles.messageCard}>No employees match &quot;{searchTerm}&quot;.</div>
      )}

      {filteredEmployees && filteredEmployees.length > 0 && (
        <div className={styles.tableCard}>
          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th scope="col">Employee ID</th>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Department</th>
                  <th scope="col">
                    <span className={styles.visuallyHidden}>Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee) => (
                  <tr key={employee.id}>
                    <td>{employee.id}</td>
                    <td>
                      <div className={styles.employeeCell}>
                        <img alt="" className={styles.employeeAvatar} src="/employee-avatar.svg" />
                        <span className={styles.employeeName}>{employee.name}</span>
                      </div>
                    </td>
                    <td>{employee.email}</td>
                    <td>{employee.department ?? "Not assigned"}</td>
                    <td className={styles.actionsCell}>
                      <button
                        aria-expanded={selectedEmployee?.id === employee.id}
                        aria-haspopup="dialog"
                        aria-label={`Actions for ${employee.name}`}
                        className={styles.actionsButton}
                        onClick={() => {
                          deleteMutation.reset();
                          setConfirmingDelete(false);
                          setAssigningDepartment(false);
                          setSelectedDepartmentId("");
                          assignMutation.reset();
                          setSelectedEmployee(employee);
                        }}
                        type="button"
                      >
                        <svg aria-hidden="true" viewBox="0 0 24 24">
                          <circle cx="12" cy="5" r="1.5" />
                          <circle cx="12" cy="12" r="1.5" />
                          <circle cx="12" cy="19" r="1.5" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedEmployee && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeActions();
            }
          }}
        >
          <section
            aria-labelledby="employee-actions-title"
            aria-modal="true"
            className={styles.modal}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                closeActions();
              }
            }}
            role="dialog"
          >
            <button
              aria-label="Close employee actions"
              autoFocus
              className={styles.closeButton}
              disabled={deleteMutation.isPending || assignMutation.isPending}
              onClick={closeActions}
              type="button"
            >
              ×
            </button>
            {confirmingDelete ? (
              <>
                <h2 id="employee-actions-title">Delete employee?</h2>
                <p className={styles.modalDescription}>
                  This will permanently delete {selectedEmployee.name}&apos;s account.
                </p>
                {deleteMutation.isError && (
                  <p className={styles.deleteError} role="alert">
                    {getApiErrorMessage(deleteMutation.error, "The employee could not be deleted.")}
                  </p>
                )}
                <div className={styles.modalActions}>
                  <button
                    className={styles.secondaryAction}
                    disabled={deleteMutation.isPending}
                    onClick={() => {
                      setConfirmingDelete(false);
                      deleteMutation.reset();
                    }}
                    type="button"
                  >
                    Cancel
                  </button>
                  <button
                    className={styles.deleteAction}
                    disabled={deleteMutation.isPending}
                    onClick={handleDelete}
                    type="button"
                  >
                    {deleteMutation.isPending ? "Deleting..." : "Delete employee"}
                  </button>
                </div>
              </>
            ) : assigningDepartment ? (
              <>
                <h2 id="employee-actions-title">Assign a department</h2>
                <p className={styles.modalDescription}>
                  Choose a department for {selectedEmployee.name}.
                </p>
                {assignMutation.isError && (
                  <p className={styles.actionError} role="alert">
                    {getApiErrorMessage(
                      assignMutation.error,
                      "The department could not be assigned.",
                    )}
                  </p>
                )}
                {departmentsQuery.isPending && (
                  <p className={styles.departmentMessage} role="status">
                    Loading departments...
                  </p>
                )}
                {departmentsQuery.isError && (
                  <div className={styles.departmentError} role="alert">
                    <p>
                      {getApiErrorMessage(
                        departmentsQuery.error,
                        "Departments could not be loaded.",
                      )}
                    </p>
                    <button
                      disabled={departmentsQuery.isFetching}
                      onClick={() => void departmentsQuery.refetch()}
                      type="button"
                    >
                      {departmentsQuery.isFetching ? "Retrying..." : "Try again"}
                    </button>
                  </div>
                )}
                {departmentsQuery.data?.length === 0 && (
                  <p className={styles.departmentMessage}>
                    No departments are available to assign.
                  </p>
                )}
                {departmentsQuery.data && departmentsQuery.data.length > 0 && (
                  <form className={styles.assignmentForm} onSubmit={handleAssignDepartment}>
                    <label className={styles.departmentField} htmlFor="assign-department">
                      Department
                      <select
                        disabled={assignMutation.isPending}
                        id="assign-department"
                        onChange={(event) => {
                          assignMutation.reset();
                          setSelectedDepartmentId(event.target.value);
                        }}
                        value={selectedDepartmentId}
                      >
                        <option value="">Choose a department</option>
                        {departmentsQuery.data.map((department) => (
                          <option key={department.id} value={department.id}>
                            {department.departmentName}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className={styles.modalActions}>
                      <button
                        className={styles.secondaryAction}
                        disabled={assignMutation.isPending}
                        onClick={() => {
                          setAssigningDepartment(false);
                          setSelectedDepartmentId("");
                          assignMutation.reset();
                        }}
                        type="button"
                      >
                        Cancel
                      </button>
                      <button
                        className={styles.profileAction}
                        disabled={!selectedDepartmentId || assignMutation.isPending}
                        type="submit"
                      >
                        {assignMutation.isPending ? "Assigning..." : "Assign department"}
                      </button>
                    </div>
                  </form>
                )}
              </>
            ) : (
              <>
                <h2 id="employee-actions-title">{selectedEmployee.name}</h2>
                <p className={styles.modalDescription}>Choose an action for this employee.</p>
                <div className={styles.modalActions}>
                  {role === "ADMIN" && !selectedEmployee.department?.trim() && (
                    <button
                      className={styles.secondaryAction}
                      onClick={() => {
                        assignMutation.reset();
                        setSelectedDepartmentId("");
                        setAssigningDepartment(true);
                      }}
                      type="button"
                    >
                      Assign department
                    </button>
                  )}
                  <button
                    className={styles.profileAction}
                    onClick={() => navigate(`${employeePathPrefix}/${selectedEmployee.id}`)}
                    type="button"
                  >
                    View profile
                  </button>
                  {role === "ADMIN" && (
                    <button
                      className={styles.deleteAction}
                      onClick={() => setConfirmingDelete(true)}
                      type="button"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
