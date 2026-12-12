import { useState } from "react";
import { PROJECT_STATUSES } from "../services/thesisServices.js";

// Create a form for editing the project information
export default function ProjectEditor({ project, onSave, onCancel }) {
  const [draft, setDraft] = useState({ ...project });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Helper function that updates the entered values
  function handleChange(event) {
    const { name, value } = event.target;
    setDraft({ ...draft, [name]: value });
    setError("");
  }

  // Helper function to save the updated project when the button is pressed
  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await onSave(draft);
    } catch (err) {
      setError(
        err.message || "Project details could not be saved. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Layout for the project editor
  return (
    <form
      id="project-editor"
      className="project-editor"
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="editor-title"
    >
      <h2 id="editor-title">Edit project</h2>
      {/* A fieldset disables all fields and both buttons together while saving. */}
      <fieldset disabled={saving}>
        <legend className="visually-hidden">Project details</legend>
        <div className="project-editor-fields">
          <label>
            Project name
            <input
              name="title"
              value={draft.title}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Status
            <select name="status" value={draft.status} onChange={handleChange}>
              {PROJECT_STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>
          <label>
            Start date
            <input
              type="date"
              name="startDate"
              value={draft.startDate}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Deadline
            <input
              type="date"
              name="deadline"
              value={draft.deadline}
              min={draft.startDate}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Group members
            <input
              type="number"
              name="memberCount"
              value={draft.memberCount}
              min="1"
              step="1"
              onChange={handleChange}
              required
            />
          </label>
        </div>
        <p className="project-save-note">
          Project details are saved online to your account.
        </p>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="project-edit-actions">
          <button className="task-button" type="submit">
            {saving ? "Saving…" : "Save project"}
          </button>
          <button className="secondary-button" type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </fieldset>
    </form>
  );
}
