import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { fetchHomepageTaskData } from "../services/thesisServices.js";
import { setTodoDone, setSharedTodoDone } from "../services/todoServices.js";
import { checkIsSupervisor } from "../services/authServices.js";
import HomePage from "../pages/HomePage.jsx";
import ListHandler from "./ListHandler.jsx";
import CalendarPage from "../pages/CalendarPage.jsx";
import QuestionsPage from "../pages/QuestionsPage.jsx";
import { useInterval, REFRESH_MS } from "../hooks/useInterval.js";

// Task data and route selection stay together in this homepage-only component.
export default function Workspace({ userId, onLogout }) {
  const { pathname } = useLocation();
  const [data, setData] = useState({
    lists: [],
    todos: [],
    loading: true,
    error: "",
  });
  const [pendingIds, setPendingIds] = useState([]);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const result = await fetchHomepageTaskData();
        if (active) setData({ ...result, loading: false, error: "" });
      } catch {
        if (active)
          setData({
            lists: [],
            todos: [],
            loading: false,
            error: "Tasks could not be loaded. Refresh the page to try again.",
          });
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [userId, pathname]);

  // Auto-refresh for the Overview: reload the task data every few seconds,
  // without the loading message, so the page doesn't flicker.
  useInterval(async () => {
    if (pathname !== "/overview") return; // only while the Overview is open
    try {
      const result = await fetchHomepageTaskData();
      setData((current) => ({ ...current, ...result, error: "" }));
    } catch (error) {
      console.error("Could not refresh tasks:", error);
    }
  }, REFRESH_MS);

  const [isSupervisor, setIsSupervisor] = useState(null);

  useEffect(() => {
    let active = true;

    setIsSupervisor(null);

    async function loadRole() {
      try {
        const result = await checkIsSupervisor();

        if (active) {
          setIsSupervisor(result);
        }
      } catch (error) {
        console.error("Could not check role:", error);
      }
    }

    loadRole();

    return () => {
      active = false;
    };
  }, [userId]);

  function getListType(todo) {
    if (todo.listType) {
      return todo.listType;
    }

    const list = data.lists.find((list) => list.id === todo.listId);

    return list?.type;
  }

  function canCompleteTask(todo) {
    if (!todo) return false;

    if (todo.listType === "shared") {
      return isSupervisor === false;
    }

    return Boolean(todo.canWrite);
  }

  // Reuse the teammate's existing public save function without changing its code.
  // Update the homepage only after Back4App accepts the change.
  async function handleToggle(id) {
    if (pendingIds.includes(id)) return;

    const todo = data.todos.find((item) => item.id === id);

    if (!todo || !canCompleteTask(todo)) return;

    const newDone = !todo.done;

    setPendingIds((current) => [...current, id]);
    setActionError("");

    try {
      if (getListType(todo) === "shared") {
        // Shared tasks use Cloud Code
        await setSharedTodoDone(id, newDone);
      } else {
        // Private tasks use existing service
        await setTodoDone(id, newDone);
      }

      setData((current) => ({
        ...current,
        todos: current.todos.map((item) =>
          item.id === id ? { ...item, done: newDone } : item,
        ),
      }));
    } catch (error) {
      console.error("Could not update task:", error);

      setActionError("The task could not be saved. Please try again.");
    } finally {
      setPendingIds((current) => current.filter((item) => item !== id));
    }
  }
  return (
    <div className="workspace-shell">
      <WorkspaceSidebar onLogout={onLogout} />
      <div className="workspace-content">
        {actionError && (
          <p className="workspace-error" role="alert">
            {actionError}
          </p>
        )}
        {/* Routes picks a screen from the URL, as in the professor's example. */}
        <Routes>
          <Route
            path="/overview"
            element={
              <HomePage
                lists={data.lists}
                todos={data.todos}
                loading={data.loading}
                error={data.error}
                pendingIds={pendingIds}
                onToggle={handleToggle}
                canCompleteTask={canCompleteTask}
              />
            }
          />
          <Route path="/reminders" element={<CalendarPage />} />
          <Route path="/questions" element={<QuestionsPage />} />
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
            element={
              <main className="workspace-placeholder">
                <ListHandler userId={userId} />
              </main>
            }
          />
        </Routes>
      </div>
    </div>
  );
}

// Text navigation uses NavLink to highlight the current page automatically.
function WorkspaceSidebar({ onLogout }) {
  return (
    <aside className="workspace-sidebar">
      <p className="workspace-label">Workspace</p>
      <nav aria-label="Workspace">
        <NavLink to="/overview">Overview</NavLink>
        <NavLink to="/reminders">Reminders</NavLink>
        <NavLink to="/tasks">Task lists</NavLink>
        <NavLink to="/questions">Questions</NavLink>
      </nav>
      <button type="button" className="workspace-logout" onClick={onLogout}>
        Log out
      </button>
    </aside>
  );
}
