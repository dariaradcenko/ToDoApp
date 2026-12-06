import { useState, useEffect } from "react";
import { fetchLists } from "../services/listServices";
import { createTodo } from "../services/todoServices";
import NewTodoForm from "./NewTodoForm";
import ToDoList from "./ToDoList";
import { useInterval, REFRESH_MS } from "../hooks/useInterval.js";
import "../pages/TaskPage.css";
import { checkIsSupervisor } from "../services/authServices.js";

export default function ListHandler({ userId }) {
  const [lists, setLists] = useState([]);
  const [refreshEvent, setRefreshEvent] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSupervisor, setIsSupervisor] = useState(false);
  const [checkingRole, setCheckingRole] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadLists() {
      try {
        setLoading(true);
        setLists([]);
        const result = await fetchLists();

        if (active) {
          setLists(result);
        }
      } catch (error) {
        if (active) {
          setError(error.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    loadLists();
    return () => {
      active = false;
    };
  }, [userId]);

  // Check whether the user is a supervisor
  useEffect(() => {
    let active = true;

    async function loadRole() {
      try {
        const result = await checkIsSupervisor();
        if (active) setIsSupervisor(result);
      } catch (error) {
        if (active) setError(error.message);
      } finally {
        if (active) setCheckingRole(false);
      }
    }

    loadRole();

    return () => {
      active = false;
    };
  }, []);

  // Auto-refresh: pick up lists that were added or removed by someone else.
  // Each list refreshes its own tasks (see ToDoList).
  useInterval(async () => {
    try {
      setLists(await fetchLists());
    } catch (error) {
      console.error("Could not refresh lists:", error);
    }
  }, REFRESH_MS);

  async function handleAdd(text, date, prio, listId) {
    await createTodo(text, date, prio, listId);

    setRefreshEvent((current) => ({
      listId,
      version: (current?.version ?? 0) + 1,
    }));
  }

  return (
    <main className="tasks-page">
      <header className="tasks-page__heading">
        <div>
          <p className="tasks-page__eyebrow">THESIS WORKSPACE</p>
          <h1>Task lists</h1>
          <p>
            {isSupervisor
              ? "View what your students are currently working on."
              : "Keep your own work organised and collaborate with your group."}
          </p>
        </div>
      </header>

      {error && (
        <p className="tasks-page__error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="tasks-page__loading" role="status">
          Loading your lists…
        </p>
      ) : (
        <>
          {!checkingRole && !isSupervisor && (
            <section
              className="tasks-page__composer"
              aria-labelledby="new-task-title"
            >
              <div className="tasks-page__section-heading">
                <div>
                  <h2 id="new-task-title">Create a task</h2>
                  <p>Add a task to your personal or shared thesis list.</p>
                </div>
              </div>
              <NewTodoForm onAdd={handleAdd} lists={lists} />
            </section>
          )}

          <div className="tasks-page__list-grid">
            {lists
              .filter((list) => (isSupervisor ? list.type === "shared" : true))
              .map((list) => (
                <section
                  key={list.id}
                  className={`tasks-page__list-card tasks-page__list-card--${list.type}`}
                  aria-label={list.name}
                >
                  <ToDoList
                    listTitle={list.name}
                    listType={list.type}
                    listId={list.id}
                    refreshEvent={refreshEvent}
                  />
                </section>
              ))}
          </div>
        </>
      )}
    </main>
  );
}
