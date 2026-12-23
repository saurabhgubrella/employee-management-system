import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { getApiErrorMessage } from "../../../app/api/getApiErrorMessage";
import { useCreateDepartment } from "../hooks/useCreateDepartment";
import { useDepartments } from "../hooks/useDepartments";
import { departmentSchema, type DepartmentFormValues } from "../schemas/departmentSchema";
import styles from "./DepartmentManagementPage.module.scss";

export function DepartmentManagementPage() {
  const departmentsQuery = useDepartments();
  const createMutation = useCreateDepartment();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: {
      departmentName: "",
      description: "",
      location: "",
    },
  });

  function handleCreateDepartment(values: DepartmentFormValues) {
    createMutation.mutate(
      {
        departmentName: values.departmentName,
        description: values.description || null,
        location: values.location || null,
      },
      {
        onSuccess: () => reset(),
      },
    );
  }

  return (
    <section className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>Admin workspace</p>
          <h1>Departments</h1>
          <p className={styles.description}>Create and manage your organization’s departments.</p>
        </div>
        <div className={styles.countCard} aria-live="polite">
          <span className={styles.countValue}>
            {departmentsQuery.data ? departmentsQuery.data.length : "—"}
          </span>
          <span className={styles.countLabel}>Departments</span>
        </div>
      </header>

      <div className={styles.content}>
        <section className={styles.formCard} aria-labelledby="create-department-heading">
          <h2 id="create-department-heading">Add a department</h2>
          <p className={styles.formDescription}>
            Add a department to make it available when employees register.
          </p>

          {createMutation.isSuccess && (
            <div className={styles.successMessage} role="status">
              Department added successfully.
            </div>
          )}

          {createMutation.isError && (
            <div className={styles.errorMessage} role="alert">
              {getApiErrorMessage(
                createMutation.error,
                "The department could not be added.",
              )}
            </div>
          )}

          <form
            className={styles.form}
            noValidate
            onChange={() => {
              if (createMutation.isSuccess || createMutation.isError) {
                createMutation.reset();
              }
            }}
            onSubmit={handleSubmit(handleCreateDepartment)}
          >
            <div className={styles.field}>
              <label htmlFor="department-name">Department name</label>
              <input
                id="department-name"
                placeholder="e.g. Engineering"
                {...register("departmentName")}
                aria-invalid={Boolean(errors.departmentName)}
                aria-describedby={
                  errors.departmentName ? "department-name-error" : undefined
                }
              />
              {errors.departmentName && (
                <span className={styles.fieldError} id="department-name-error" role="alert">
                  {errors.departmentName.message}
                </span>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="department-description">Description (optional)</label>
              <textarea
                id="department-description"
                rows={3}
                {...register("description")}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description ? "department-description-error" : undefined
                }
              />
              {errors.description && (
                <span className={styles.fieldError} id="department-description-error" role="alert">
                  {errors.description.message}
                </span>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="department-location">Location (optional)</label>
              <input
                id="department-location"
                placeholder="e.g. New York"
                {...register("location")}
                aria-invalid={Boolean(errors.location)}
                aria-describedby={errors.location ? "department-location-error" : undefined}
              />
              {errors.location && (
                <span className={styles.fieldError} id="department-location-error" role="alert">
                  {errors.location.message}
                </span>
              )}
            </div>

            <button className={styles.submitButton} disabled={createMutation.isPending} type="submit">
              {createMutation.isPending ? "Adding department..." : "Add department"}
            </button>
          </form>
        </section>

        <section className={styles.listSection} aria-labelledby="department-list-heading">
          <div className={styles.listHeading}>
            <h2 id="department-list-heading">All departments</h2>
            {departmentsQuery.data && <span>{departmentsQuery.data.length} total</span>}
          </div>

          {departmentsQuery.isPending && (
            <div className={styles.stateCard} role="status">
              Loading departments...
            </div>
          )}

          {departmentsQuery.isError && (
            <div className={styles.errorMessage} role="alert">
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
            <div className={styles.stateCard}>No departments have been added yet.</div>
          )}

          {departmentsQuery.data && departmentsQuery.data.length > 0 && (
            <div className={styles.departmentGrid}>
              {departmentsQuery.data.map((department) => (
                <article className={styles.departmentCard} key={department.id}>
                  <div className={styles.departmentMark} aria-hidden="true">
                    {department.departmentName.trim().charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3>{department.departmentName}</h3>
                    <p>{department.description || "No description provided."}</p>
                    <span>{department.location || "Location not set"}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
