import { useState, useEffect } from "react";
import { fetchLists } from "../services/listServices";
import { fetchTodos } from "../services/todoServices";
import { useInterval, REFRESH_MS } from "../hooks/useInterval.js";
import "./CalendarPage.css";

// Convert dates to YYYY-MM-DD
function dateKey(date) {
  if (!date) return "";

  if (date instanceof Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  return String(date).slice(0, 10);
}

// All tasks from every task list, with the name of the list they are in.
async function fetchCalendarTasks() {
  const lists = await fetchLists();

  // Exclude supervisor suggestions
  const taskLists = lists.filter((list) => list.type !== "supervisor");

  // Fetch tasks from each list
  const results = await Promise.all(
    taskLists.map(async (list) => {
      const todos = await fetchTodos(list.id);

      return todos.map((todo) => ({
        ...todo,
        listName: list.name,
      }));
    }),
  );

  return results.flat();
}

export default function CalendarPage() {
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(dateKey(new Date()));

  // STEP 1: Fetch tasks from Back4App
  useEffect(() => {
    let active = true;

    async function loadTasks() {
      try {
        const result = await fetchCalendarTasks();

        if (active) {
          setTasks(result);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      }
    }

    loadTasks();

    return () => {
      active = false;
    };
  }, []);

  // Auto-refresh: reload the tasks every few seconds (polling).
  useInterval(async () => {
    try {
      setTasks(await fetchCalendarTasks());
    } catch (err) {
      console.error("Could not refresh reminders:", err);
    }
  }, REFRESH_MS);

  // STEP 2: Calendar calculations
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Start the week on Monday
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;

  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // STEP 3: Change month
  function changeMonth(amount) {
    setCurrentMonth(new Date(year, month + amount, 1));
  }

  // STEP 4: Find tasks for selected date
  const selectedTasks = tasks.filter(
    (task) => dateKey(task.date) === selectedDate,
  );

  // STEP 5: Display calendar
  return (
    <div className="calendar-page">
      <h1>Reminders</h1>
      <p>View your thesis tasks and deadlines.</p>

      {error && <p role="alert">{error}</p>}

      <div className="calendar">
        <div className="calendar-header">
          <button onClick={() => changeMonth(-1)}>Previous</button>

          <h2>
            {currentMonth.toLocaleDateString("en-GB", {
              month: "long",
              year: "numeric",
            })}
          </h2>

          <button onClick={() => changeMonth(1)}>Next</button>
        </div>

        <div className="calendar-grid">
          {/* Weekday headings */}
          {weekdays.map((day) => (
            <div key={day} className="weekday">
              {day}
            </div>
          ))}

          {/* Empty cells before the first day */}
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}

          {/* Calendar days */}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
            const dayDate = dateKey(new Date(year, month, day));

            const dayTasks = tasks.filter(
              (task) => dateKey(task.date) === dayDate,
            );

            return (
              <button
                key={day}
                type="button"
                className={
                  selectedDate === dayDate
                    ? "calendar-day selected"
                    : "calendar-day"
                }
                onClick={() => setSelectedDate(dayDate)}
              >
                <span>{day}</span>

                {dayTasks.length > 0 && (
                  <span className="task-dot">{dayTasks.length}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tasks for the selected day */}
      <div className="calendar-tasks">
        <h2>Tasks for {selectedDate}</h2>

        {selectedTasks.length === 0 ? (
          <p>No tasks for this day.</p>
        ) : (
          <ul>
            {selectedTasks.map((task) => (
              <li key={task.id}>
                <h3>{task.text}</h3>

                <p>List: {task.listName}</p>

                <p>Priority: {task.prio || "None"}</p>

                <p>Status: {task.done ? "Completed" : "Pending"}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
