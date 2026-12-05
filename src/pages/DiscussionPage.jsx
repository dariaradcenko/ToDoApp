import { useState, useEffect } from "react";
import NewQuestionForm from "../components/NewQuestionForm.jsx";
import QuestionItem from "../components/QuestionItem.jsx";
import {
  fetchQuestions,
  createQuestion,
  deleteQuestion,
} from "../services/discussionServices.js";
import "./DiscussionPage.css";

// Same as the ToDoList from the lectures
export default function DiscussionPage() {
  const [questions, setQuestions] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  // Load all questions when the page opens.
  useEffect(() => {
    async function load() {
      try {
        setQuestions(await fetchQuestions());
        setStatus("ready");
      } catch (error) {
        console.error(error);
        setStatus("failed");
      }
    }
    load();
  }, []);

  // Polling (Efficient Communication with the Backend lecture): ask again
  // every 5 seconds, so what the rest of the group adds or deletes
  // shows up without refreshing the page.
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        setQuestions(await fetchQuestions());
      } catch (error) {
        // A missed poll is not worth an error message: the next one tries again.
        console.error(error);
      }
    }, 5000);

    return () => clearInterval(interval); // the page is closed: stop asking
  }, []);

  async function handleAdd(text, kind) {
    setError("");
    try {
      const newQuestion = await createQuestion(text, kind);
      setQuestions((current) => [...current, newQuestion]);
    } catch (error) {
      setError(error.message);
    }
  }

  // Same as handleRemove in ToDoList from the lectures
  async function handleRemove(questionId) {
    setError("");
    try {
      await deleteQuestion(questionId);
      setQuestions((current) =>
        current.filter((question) => question.id !== questionId),
      );
    } catch (error) {
      setError(error.message);
    }
  }

  if (status === "loading")
    return (
      <main className="home-page">
        <p>Loading discussions…</p>
      </main>
    );
  if (status === "failed")
    return (
      <main className="home-page">
        <p className="workspace-error">
          Could not reach the server. Try again.
        </p>
      </main>
    );

  const groupQuestions = questions.filter(
    (question) => question.kind === "group",
  );
  return (
    <main className="home-page discussion-page">
      <header className="home-header">
        <h1>Discussions</h1>
        <p>
          Talk things through with your thesis group.
        </p>
      </header>

      {error && (
        <p className="workspace-error" role="alert">
          {error}
        </p>
      )}

      <div className="home-task-panels">
        <section className="summary-card discussion-card">
          <header className="summary-heading">
            <div>
              <h2 id="group-heading">
                Group discussions ({groupQuestions.length})
              </h2>
              <p>Visible to your thesis group</p>
            </div>
          </header>
          {groupQuestions.length === 0 ? (
            <p className="summary-empty">No discussion points yet.</p>
          ) : (
            <ul
              className="question-list"
              role="list"
              aria-labelledby="group-heading"
            >
              {groupQuestions.map((question) => (
                <QuestionItem
                  key={question.id}
                  question={question}
                  onRemove={handleRemove}
                />
              ))}
            </ul>
          )}
          <NewQuestionForm
            id="new-group-question"
            label="New discussion point"
            buttonText="+ Add discussion point"
            onAdd={(text) => handleAdd(text, "group")}
          />
        </section>

      </div>
    </main>
  );
}
