// Normalize a date to "YYYY-MM-DD"
export function dateInputValue(value) {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// Format a task's due date for display
export function formatTaskDate(
  value,
  options = { month: "short", day: "numeric" },
) {
  const day = dateInputValue(value);
  return day
    ? new Date(`${day}T12:00:00`).toLocaleDateString("en-US", options)
    : "No due date";
}
