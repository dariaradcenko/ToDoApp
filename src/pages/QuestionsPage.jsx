import { useState, useEffect } from "react";
import QuestionItem from "../components/QuestionItem.jsx";
import {
  fetchQuestions,
  createQuestion,
  deleteQuestion,
} from "../services/questionServices.js";
import { checkIsSupervisor } from "../services/authServices.js";
import { useInterval, REFRESH_MS } from "../hooks/useInterval.js";
import "./TaskPage.css";
import "./QuestionsPage.css";

export default function QuestionsPage() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [isSupervisor, setIsSupervisor] = useState(false);
  const [checkingRole, setCheckingRole] = useState(true);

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

  // Fetch questions
  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const result = await fetchQuestions();
        if (active) setQuestions(result);
      } catch (error) {
        if (active) setError(error.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  // Automatically refresh questions
  useInterval(async () => {
    try {
      setQuestions(await fetchQuestions());
    } catch (error) {
      console.error(error);
    }
  }, REFRESH_MS);

  // Add a question
  async function handleAdd(event) {
    event.preventDefault();

    if (!text.trim()) {
      setError("Please enter a question.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const newQuestion = await createQuestion(text.trim());
      setQuestions((current) => [newQuestion, ...current]);
      setText("");
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  // Delete a question
  async function handleRemove(questionId) {
    setError("");

    await deleteQuestion(questionId);

    setQuestions((current) =>
      current.filter((question) => question.id !== questionId),
    );
  }

  return (
    <main className="tasks-page questions-page">
      <header className="tasks-page__heading">
        <div>
          <p className="tasks-page__eyebrow">THESIS WORKSPACE</p>

          <h1>Questions</h1>

          <p>
            {isSupervisor
              ? "Read and answer the questions from your thesis group."
              : "Collect questions for your supervisor and read their answers."}
          </p>
        </div>
      </header>

      {!checkingRole && !isSupervisor && (
        <section
          className="tasks-page__composer"
          aria-labelledby="new-question-title"
        >
          <div className="tasks-page__section-heading">
            <div>
              <h2 id="new-question-title">Ask a question</h2>

              <p>Your supervisor and your thesis group will see it.</p>
            </div>
          </div>

          <form
            className="questions-page__form"
            onSubmit={handleAdd}
            noValidate
          >
            {/* NEW: Horizontal container */}
            <div className="question-form-row">
              <div className="tasks-page__field">
                <label htmlFor="question-text">Question</label>

                <input
                  id="question-text"
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  placeholder="e.g. Is our method section detailed enough?"
                  autoComplete="off"
                  required
                />
              </div>
              <button
                className="tasks-page__primary-button"
                type="submit"
                disabled={saving}
              >
                {saving ? "Saving…" : "+ Add question"}
              </button>
            </div>

            {error && (
              <p className="tasks-page__error" role="alert">
                {error}
              </p>
            )}
          </form>
        </section>
      )}

      <section
        className="tasks-page__list-card tasks-page__list-card--supervisor"
        aria-labelledby="questions-title"
      >
        <div className="tasks-page__list-heading">
          <div>
            <span className="tasks-page__list-kind tasks-page__list-kind--supervisor">
              SUPERVISION
            </span>

            <h2 id="questions-title">
              {isSupervisor
                ? "Questions from your group"
                : "Questions for your supervisor"}
            </h2>

            <p>
              {isSupervisor
                ? "Open a question to answer it."
                : "Open a question to see the answers."}
            </p>
          </div>

          <span className="tasks-page__count">
            {questions.length}{" "}
            {questions.length === 1 ? "question" : "questions"}
          </span>
        </div>

        {loading ? (
          <p className="tasks-page__empty">Loading questions…</p>
        ) : questions.length === 0 ? (
          <div className="tasks-page__empty">
            <span className="tasks-page__empty-icon" aria-hidden="true">
              ✦
            </span>

            <p>No questions yet</p>

            <small>
              {isSupervisor
                ? "Your group hasn't asked anything yet."
                : "Use the form above to ask your first question."}
            </small>
          </div>
        ) : (
          <ul className="tasks-page__items tasks-page__suggestion-items">
            {questions.map((question) => (
              <QuestionItem
                key={question.id}
                question={question}
                isSupervisor={isSupervisor}
                onRemove={handleRemove}
              />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
