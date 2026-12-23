import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import type { UserRole } from "../../features/auth/types/auth.types";

interface RequireAuthProps {
  requiredRole?: UserRole;
}

export function RequireAuth({ requiredRole }: RequireAuthProps) {
  const { token, role } = useAppSelector((state) => state.auth);
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!role) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (requiredRole && role !== requiredRole) {
    return (
      <Navigate
        to={role === "ADMIN" ? "/admin/dashboard" : "/employee/dashboard"}
        replace
      />
    );
  }

  return <Outlet />;
}
