import { formatTaskDate } from "../utils/taskDates.js";

// Create a single task
export default function TaskItem({
  todo,
  onToggle,
  onRemove,
  canComplete,
  canDelete,
  listType,
}) {
  // Delete the task
  function handleRemoveClick() {
    if (window.confirm(`Delete "${todo.text}"?`)) {
      onRemove(todo.id);
    }
  }

  // Layout of the task
  return (
    <li
      className={`tasks-page__item${todo.done ? " tasks-page__item--done" : ""}`}
    >
      <input
        className="tasks-page__checkbox"
        type="checkbox"
        checked={Boolean(todo.done)}
        onChange={() => onToggle(todo.id)}
        disabled={!canComplete}
        aria-label={`Mark ${todo.text} ${todo.done ? "incomplete" : "complete"}`}
      />
      <div className="tasks-page__item-content">
        <span className="tasks-page__item-text">{todo.text}</span>
        <div className="tasks-page__item-meta">
          {todo.prio && (
            <span
              className={`tasks-page__priority tasks-page__priority--${todo.prio}`}
            >
              {todo.prio} priority
            </span>
          )}
          {todo.date && (
            <span className="tasks-page__item-date">
              Due {formatTaskDate(todo.date)}
            </span>
          )}
          {listType === "shared" && todo.authorName && (
            <span className="tasks-page__item-date">
              Created by {todo.authorName}
            </span>
          )}
        </div>
      </div>
      {canDelete && (
        <button
          className="tasks-page__remove-button"
          type="button"
          onClick={handleRemoveClick}
          aria-label={`Delete ${todo.text}`}
          title="Delete task"
        >
          ×
        </button>
      )}
    </li>
  );
}
