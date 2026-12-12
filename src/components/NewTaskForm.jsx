import { useState } from "react";

// Create a new form for creating a task
export default function NewTaskForm({ onAdd, lists = [] }) {
  const [text, setText] = useState("");
  const [date, setDate] = useState("");
  const [prio, setPrio] = useState("low");
  const [listId, setListId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Helper function to create task when the button is pressed
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    // Conditions
    if (!text.trim()) {
      setError("Please enter a task name.");
      return;
    }

    if (!date) {
      setError("Please select a due date.");
      return;
    }

    if (!listId) {
      setError("Please select a list.");
      return;
    }

    setSaving(true);

    try {
      await onAdd(text.trim(), date, prio, listId);

      setText("");
      setDate("");
      setPrio("low");
      setListId("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // Layout for the form
  return (
    <form className="tasks-page__task-form" onSubmit={handleSubmit} noValidate>
      <div className="tasks-page__field tasks-page__field--task">
        <label htmlFor="new-task-text">Task name</label>
        <input
          id="new-task-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g. Finish literature review"
          required
        />
      </div>
      <div className="tasks-page__field">
        <label htmlFor="new-task-date">Due date</label>
        <input
          id="new-task-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          min="2020-01-01"
          max="2050-01-01"
          required
        />
      </div>
      <div className="tasks-page__field">
        <label htmlFor="new-task-priority">Priority</label>
        <select
          id="new-task-priority"
          value={prio}
          onChange={(e) => setPrio(e.target.value)}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>
      <div className="tasks-page__field">
        <label htmlFor="new-task-list">Add to list</label>
        <select
          id="new-task-list"
          value={listId}
          onChange={(e) => setListId(e.target.value)}
          required
        >
          <option value="">Choose a list</option>
          {lists.map((list) => (
            <option key={list.id} value={list.id}>
              {list.name}
            </option>
          ))}
        </select>
      </div>
      <div className="tasks-submit">
        <button
          className="tasks-page__primary-button"
          type="submit"
          disabled={saving}
        >
          {saving ? "Saving…" : "+ Add task"}
        </button>

        {error && (
          <p className="tasks-page__error" role="alert">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}
