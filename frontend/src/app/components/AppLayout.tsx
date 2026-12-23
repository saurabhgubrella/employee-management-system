import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { NavLink, Outlet, useNavigate, useSearchParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { loggedOut } from "../store/authSlice";
import styles from "./AppLayout.module.scss";

export function AppLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();
  const { token, role: authRole } = useAppSelector((state) => state.auth);
  const role = token ? authRole : null;
  const searchTerm = searchParams.get("search") ?? "";
  const employeePath = role === "ADMIN" ? "/admin/employees" : "/employee/employees";

  function handleLogout() {
    dispatch(loggedOut());
    queryClient.removeQueries({ queryKey: ["employee"] });
    queryClient.removeQueries({ queryKey: ["employees"] });
    setIsMenuOpen(false);
    navigate("/");
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchTerm.trim();
    navigate(query ? `${employeePath}?search=${encodeURIComponent(query)}` : employeePath);
    setIsMenuOpen(false);
  }

  function handleSearchChange(value: string) {
    setSearchParams(
      (currentParams) => {
        const nextParams = new URLSearchParams(currentParams);
        if (value) {
          nextParams.set("search", value);
        } else {
          nextParams.delete("search");
        }
        return nextParams;
      },
      { replace: true },
    );
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerStart}>
          {role && (
            <button
              aria-controls="workspace-navigation"
              aria-expanded={isMenuOpen}
              aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className={styles.menuButton}
              onClick={() => setIsMenuOpen((open) => !open)}
              type="button"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}
          <NavLink className={styles.brand} to="/">
            <span className={styles.brandMark}>EM</span>
            <span>PeoplePilot</span>
          </NavLink>
        </div>
        {token && role && (
          <form className={styles.searchForm} role="search" onSubmit={handleSearch}>
            <input
              aria-label="Search employees"
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search employees"
              type="search"
              value={searchTerm}
            />
            <button type="submit">Search</button>
          </form>
        )}
        <div className={styles.actions}>
          {token ? (
            <>
              <NavLink
                aria-label="Open your profile"
                className={styles.profileButton}
                to="/employee/profile"
              >
                <img alt="" src="/employee-avatar.svg" />
              </NavLink>
              <button className={styles.loginButton} onClick={handleLogout} type="button">
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink className={styles.loginButton} to="/login">
                Log in
              </NavLink>
              <NavLink className={styles.registerButton} to="/register">
                Get started
              </NavLink>
            </>
          )}
        </div>
      </header>
      {isMenuOpen && role && (
        <div
          className={styles.drawerBackdrop}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsMenuOpen(false);
            }
          }}
        >
          <aside
            aria-label="Workspace navigation"
            aria-modal="true"
            className={styles.drawer}
            id="workspace-navigation"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setIsMenuOpen(false);
              }
            }}
            role="dialog"
          >
            <div className={styles.drawerHeader}>
              <span>Navigation</span>
              <button
                aria-label="Close navigation menu"
                autoFocus
                className={styles.drawerClose}
                onClick={() => setIsMenuOpen(false)}
                type="button"
              >
                ×
              </button>
            </div>
            <nav className={styles.drawerLinks} aria-label="Workspace navigation links">
              <NavLink
                className={styles.drawerLink}
                onClick={() => setIsMenuOpen(false)}
                to={role === "ADMIN" ? "/admin/dashboard" : "/employee/dashboard"}
              >
                Dashboard
              </NavLink>
              <NavLink
                className={styles.drawerLink}
                onClick={() => setIsMenuOpen(false)}
                to={employeePath}
              >
                Employee management
              </NavLink>
              {role === "ADMIN" && (
                <NavLink
                  className={styles.drawerLink}
                  onClick={() => setIsMenuOpen(false)}
                  to="/admin/departments"
                >
                  Department management
                </NavLink>
              )}
              <NavLink
                className={styles.drawerLink}
                onClick={() => setIsMenuOpen(false)}
                to="/employee/profile"
              >
                My profile
              </NavLink>
              <NavLink
                className={styles.drawerLink}
                onClick={() => setIsMenuOpen(false)}
                to="/employee/change-password"
              >
                Change Password
              </NavLink>
            </nav>
          </aside>
        </div>
      )}
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
