import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { fetchHomepageTaskData } from "../services/thesisServices.js";
import { checkIsSupervisor } from "../services/authServices.js";
import { useInterval, REFRESH_MS } from "../hooks/useInterval.js";
import HomePage from "../pages/HomePage.jsx";
import TaskPage from "../pages/TaskPage.jsx";
import QuestionsPage from "../pages/QuestionsPage.jsx";

// Manage navigation and
export default function Workspace({ userId, onLogout }) {
  const { pathname } = useLocation();
  const [data, setData] = useState({
    lists: [],
    todos: [],
    loading: true,
    error: "",
  });
  const [actionError, setActionError] = useState("");

  // Get task data when workspace opens or something changes
  useEffect(() => {
    if (pathname !== "/overview") return;

    let active = true;

    async function load() {
      try {
        const result = await fetchHomepageTaskData();

        if (active) {
          setData({ ...result, loading: false, error: "" });
        }
      } catch {
        if (active) {
          setData({
            lists: [],
            todos: [],
            loading: false,
            error: "Tasks could not be loaded. Refresh the page to try again.",
          });
        }
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [userId, pathname]);

  // Auto-refresh whenever another user modified something
  useInterval(async () => {
    if (pathname !== "/overview") return;

    try {
      const result = await fetchHomepageTaskData();
      setData((current) => ({ ...current, ...result, error: "" }));
    } catch (error) {
      console.error("Could not refresh tasks:", error);
    }
  }, REFRESH_MS);

  // Check if the user is a supervisor for access management, so we don't have to do it on every page seperately
  const [isSupervisor, setIsSupervisor] = useState(null);
  const [roleError, setRoleError] = useState("");

  useEffect(() => {
    let active = true;

    setIsSupervisor(null);
    setRoleError("");

    async function loadRole() {
      try {
        const result = await checkIsSupervisor();

        if (active) {
          setIsSupervisor(result);
        }
      } catch (error) {
        if (active) {
          setRoleError("Could not check role");
        }
      }
    }

    loadRole();

    return () => {
      active = false;
    };
  }, [userId]);

  // Error if a user's role cannot be found
  if (roleError) {
    return <p role="alert">{roleError}</p>;
  }

  // Wait for the role check before loading the workspace
  if (isSupervisor === null) {
    return <p role="status">Loading workspace…</p>;
  }

  // Layout for the workspace
  return (
    <div className="workspace-shell">
      <WorkspaceSidebar onLogout={onLogout} />

      <div className="workspace-content">
        {actionError && (
          <p className="workspace-error" role="alert">
            {actionError}
          </p>
        )}
        <Routes>
          <Route
            path="/overview"
            element={
              <HomePage
                lists={data.lists}
                todos={data.todos}
                loading={data.loading}
                error={data.error}
                isSupervisor={isSupervisor}
              />
            }
          />

          <Route
            path="/questions"
            element={<QuestionsPage isSupervisor={isSupervisor} />}
          />

          <Route
            path="*"
            element={
              <main className="workspace-placeholder">
                <h1>Page not found</h1>
                <Link to="/overview">Back to overview</Link>
              </main>
            }
          />

          <Route
            path="/tasks"
            element={<TaskPage userId={userId} isSupervisor={isSupervisor} />}
          />
        </Routes>
      </div>
    </div>
  );
}

// Sidebar navigation
function WorkspaceSidebar({ onLogout }) {
  return (
    <aside className="workspace-sidebar">
      <p className="workspace-label">Workspace</p>

      <nav aria-label="Workspace">
        <NavLink to="/overview">Overview</NavLink>
        <NavLink to="/tasks">Task lists</NavLink>
        <NavLink to="/questions">Questions</NavLink>
      </nav>

      <button type="button" className="workspace-logout" onClick={onLogout}>
        Log out
      </button>
    </aside>
  );
}
