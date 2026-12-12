import { formatTaskDate } from "../utils/taskDates.js";
import { getUpcoming } from "../utils/getUpcoming.js";
import { Link } from "react-router-dom";

// Create an overview of the upcoming tasks
export default function UpcomingTasks({ todos, lists, loading, error }) {
  const { upcoming } = getUpcoming(todos, lists);

  // Layout for the upcoming tasks
  return (
    <div className="home-task-panels">
      <section className="summary-card" aria-labelledby="upcoming-title">
        <header className="summary-heading">
          <div>
            <h2 id="upcoming-title">Coming up</h2>
            <p>Next 7 days</p>
          </div>
        </header>
        {loading ? (
          <p className="summary-empty" role="status">
            Loading deadlines…
          </p>
        ) : error ? (
          <p className="summary-empty">
            Deadlines will appear when your task lists can be loaded.
          </p>
        ) : upcoming.length === 0 ? (
          <p className="summary-empty">
            No unfinished tasks due in the next 7 days.
          </p>
        ) : (
          <ul className="upcoming-list">
            {upcoming.map((todo) => (
              <li key={todo.id}>
                <Link to="/tasks">
                  <span className="date-badge" aria-hidden="true">
                    <span>{formatTaskDate(todo.date, { month: "short" })}</span>
                    <strong>
                      {formatTaskDate(todo.date, { day: "numeric" })}
                    </strong>
                  </span>
                  <span>
                    {todo.text}
                    <span className="visually-hidden">
                      , due {formatTaskDate(todo.date)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
