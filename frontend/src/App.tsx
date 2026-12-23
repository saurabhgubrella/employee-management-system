import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./app/components/AppLayout";
import { RequireAuth } from "./app/components/RequireAuth";
import { HomePage } from "./app/pages/HomePage";
import { RoutePlaceholder } from "./app/pages/RoutePlaceholder";
import { EmployeeDetailsPage } from "./features/employees/pages/EmployeeDetailsPage";
import { EmployeeListPage } from "./features/employees/pages/EmployeeListPage";
import { EmployeeProfilePage } from "./features/employees/pages/EmployeeProfilePage";

const AdminDashboardPage = lazy(() =>
  import("./features/departments/pages/AdminDashboardPage").then((module) => ({
    default: module.AdminDashboardPage,
  })),
);
const ChangePasswordPage = lazy(() =>
  import("./features/auth/pages/ChangePasswordPage").then((module) => ({
    default: module.ChangePasswordPage,
  })),
);
const LoginPage = lazy(() =>
  import("./features/auth/pages/LoginPage").then((module) => ({
    default: module.LoginPage,
  })),
);
const RegisterPage = lazy(() =>
  import("./features/auth/pages/RegisterPage").then((module) => ({
    default: module.RegisterPage,
  })),
);
const DepartmentManagementPage = lazy(() =>
  import("./features/departments/pages/DepartmentManagementPage").then((module) => ({
    default: module.DepartmentManagementPage,
  })),
);

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route
          path="/login"
          element={
            <Suspense fallback={<RoutePlaceholder title="Loading login..." />}>
              <LoginPage />
            </Suspense>
          }
        />
        <Route
          path="/register"
          element={
            <Suspense fallback={<RoutePlaceholder title="Loading registration..." />}>
              <RegisterPage />
            </Suspense>
          }
        />
        <Route element={<RequireAuth />}>
          <Route path="/employee/profile" element={<EmployeeProfilePage />} />
          <Route
            path="/employee/change-password"
            element={
              <Suspense fallback={<RoutePlaceholder title="Loading password settings..." />}>
                <ChangePasswordPage />
              </Suspense>
            }
          />
        </Route>
        <Route element={<RequireAuth requiredRole="ADMIN" />}>
          <Route
            path="/admin/dashboard"
            element={
              <Suspense fallback={<RoutePlaceholder title="Loading admin dashboard..." />}>
                <AdminDashboardPage />
              </Suspense>
            }
          />
          <Route path="/admin/employees" element={<EmployeeListPage />} />
          <Route path="/admin/employees/:id" element={<EmployeeDetailsPage />} />
          <Route
            path="/admin/departments"
            element={
              <Suspense fallback={<RoutePlaceholder title="Loading departments..." />}>
                <DepartmentManagementPage />
              </Suspense>
            }
          />
        </Route>
        <Route element={<RequireAuth requiredRole="EMPLOYEE" />}>
          <Route
            path="/employee/dashboard"
            element={<RoutePlaceholder title="Employee dashboard" />}
          />
          <Route path="/employee/employees" element={<EmployeeListPage />} />
          <Route path="/employee/employees/:id" element={<EmployeeDetailsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
