import { useState, useEffect } from "react";
import TaskItem from "./TaskItem.jsx";
import {
  fetchTodos,
  setTodoDone,
  setSharedTodoDone,
  deleteTodo,
  deleteSharedTodo,
} from "../services/todoServices.js";
import { useInterval, REFRESH_MS } from "../hooks/useInterval.js";

// Create the task list
export default function TaskList({
  listTitle,
  listId,
  listType,
  refreshEvent,
  isSupervisor,
}) {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get the tasks
  useEffect(() => {
    if (refreshEvent && refreshEvent.listId !== listId) return;

    let active = true;
    async function load() {
      setLoading(true);
      try {
        const result = await fetchTodos(listId);
        if (active) setTodos(result);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [listId, refreshEvent]);

  // Auto-refresh whenever another user modifies tasks
  useInterval(async () => {
    try {
      setTodos(await fetchTodos(listId));
    } catch (err) {
      console.error("Could not refresh tasks:", err);
    }
  }, REFRESH_MS);

  // Helper function that is called whenever a task is checked
  async function handleToggle(id) {
    const todo = todos.find((task) => task.id === id);

    if (!todo) return;

    const newDone = !todo.done;

    try {
      if (listType === "shared") {
        await setSharedTodoDone(id, newDone);
      } else {
        await setTodoDone(id, newDone);
      }

      setTodos((current) =>
        current.map((task) =>
          task.id === id ? { ...task, done: newDone } : task,
        ),
      );
    } catch (error) {
      console.error("Could not save task:", error);
      setError(error.message);
    }
  }

  // Helper function that is called whenever a task is deleted
  async function handleRemove(id) {
    try {
      if (listType === "shared") {
        if (isSupervisor !== false) return;

        await deleteSharedTodo(id);
      } else {
        const todo = todos.find((task) => task.id === id);

        if (!todo?.canWrite) return;

        await deleteTodo(id);
      }
      setTodos((current) => current.filter((todo) => todo.id !== id));
    } catch (error) {
      console.error("Could not delete task:", error);
      setError(error.message);
    }
  }

  const completed = todos.filter((todo) => todo.done).length;
  const description =
    listType === "private"
      ? "Only visible to you."
      : "Collaborate on tasks with your thesis group.";

  // Layout of the task list
  return (
    <div className="tasks-page__todo-list">
      <div
        className={`tasks-page__list-heading ${
          isSupervisor ? "supervisor-heading" : ""
        }`}
      >
        <div>
          <span
            className={`tasks-page__list-kind tasks-page__list-kind--${listType}`}
          >
            {listType === "private" ? "PERSONAL" : "SHARED"}
          </span>
          <h2>{listTitle}</h2>
          {!isSupervisor && <p>{description}</p>}
        </div>
        <span className="tasks-page__count">
          {todos.length} {todos.length === 1 ? "task" : "tasks"}
        </span>
      </div>

      {error && (
        <p className="task-page-error" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p className="tasks-page__empty">Loading tasks…</p>
      ) : todos.length === 0 ? (
        <div className="tasks-page__empty">
          <span className="tasks-page__empty-icon" aria-hidden="true">
            ✓
          </span>
          <p>No tasks yet</p>
          <small>Use the form above to add your first task.</small>
        </div>
      ) : (
        <>
          <ul className="tasks-page__items">
            {todos.map((todo) => (
              <TaskItem
                key={todo.id}
                todo={todo}
                onToggle={handleToggle}
                onRemove={handleRemove}
                canComplete={
                  listType === "shared"
                    ? isSupervisor === false
                    : listType === "private" && todo.canWrite
                }
                canDelete={
                  listType === "shared" ? isSupervisor === false : todo.canWrite
                }
                listType={listType}
              />
            ))}
          </ul>
          <p className="tasks-page__progress">
            {completed} of {todos.length} completed
          </p>
        </>
      )}
    </div>
  );
}
