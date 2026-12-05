import { useState } from "react";
import { fetchReplies, createReply } from "../services/questionServices.js";
import { useInterval, REFRESH_MS } from "../hooks/useInterval.js";

export default function QuestionItem({ question, isSupervisor, onRemove }) {
  const [open, setOpen] = useState(false);
  const [replies, setReplies] = useState([]);
  const [status, setStatus] = useState("loading");
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadReplies() {
    try {
      setReplies(await fetchReplies(question.id));
      setStatus("ready");
    } catch (error) {
      console.error(error);
      setStatus("failed");
    }
  }

  function handleToggle() {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) {
      setStatus("loading");
      loadReplies();
    }
  }

  useInterval(() => {
    if (open) loadReplies();
  }, REFRESH_MS);

  async function handleReply(event) {
    event.preventDefault();
    if (!text.trim() || saving) return;
    setSaving(true);
    try {
      const reply = await createReply(question.id, text.trim(), isSupervisor);
      // Updater function (stale state lecture).
      setReplies((current) => [...current, reply]);
      setText("");
    } catch (error) {
      console.error(error);
      setStatus("failed");
    } finally {
      setSaving(false);
    }
  }

  function handleRemoveClick() {
    if (window.confirm(`Delete "${question.text}" and all its replies?`)) {
      onRemove(question.id);
    }
  }

  return (
    <li className="tasks-page__suggestion-item questions-page__item">
      <div className="tasks-page__suggestion-info">
        <span className="tasks-page__item-text">{question.text}</span>
        <div className="tasks-page__item-meta">
          <span className="tasks-page__item-date">
            Asked by {question.authorName}
          </span>
        </div>
      </div>

      <div className="tasks-page__suggestion-actions">
        <button
          type="button"
          className="tasks-page__secondary-button"
          aria-expanded={open}
          onClick={handleToggle}
        >
          {open ? "Hide replies ▲" : "Replies ▼"}
        </button>
        {question.canDelete ? (
          <button
            type="button"
            className="tasks-page__remove-button"
            onClick={handleRemoveClick}
            aria-label={`Delete ${question.text}`}
            title="Delete question"
          >
            ×
          </button>
        ) : (
          <span className="questions-page__remove-spacer" aria-hidden="true" />
        )}
      </div>

      {open && (
        <div className="questions-page__thread">
          {status === "loading" && (
            <p className="questions-page__muted">Loading replies…</p>
          )}
          {status === "failed" && (
            <p className="tasks-page__error" role="alert">
              Could not load the replies. Try again.
            </p>
          )}
          {status === "ready" &&
            (replies.length === 0 ? (
              <p className="questions-page__muted">No replies yet.</p>
            ) : (
              <ul className="questions-page__replies">
                {replies.map((reply) => (
                  <li
                    key={reply.id}
                    className={`questions-page__reply${
                      reply.fromSupervisor
                        ? " questions-page__reply--supervisor"
                        : ""
                    }`}
                  >
                    <span className="questions-page__reply-author">
                      {reply.authorName}
                      {reply.fromSupervisor && (
                        <span className="tasks-page__list-kind tasks-page__list-kind--supervisor">
                          SUPERVISOR
                        </span>
                      )}
                    </span>
                    {reply.text}
                  </li>
                ))}
              </ul>
            ))}

          <form className="questions-page__reply-form" onSubmit={handleReply}>
            <label htmlFor={`reply-${question.id}`} className="visually-hidden">
              {isSupervisor ? "Write an answer" : "Write a reply"}
            </label>
            <input
              id={`reply-${question.id}`}
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder={isSupervisor ? "Write an answer…" : "Write a reply…"}
              autoComplete="off"
            />
            <button
              type="submit"
              className="tasks-page__primary-button"
              disabled={!text.trim() || saving}
            >
              {saving ? "Sending…" : isSupervisor ? "Answer" : "Reply"}
            </button>
          </form>
        </div>
      )}
    </li>
  );
}
