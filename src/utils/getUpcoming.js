import { dateInputValue } from "./taskDates.js";

// Get the tasks for the upcoming from the task list
export function getUpcoming(todos, lists, today = new Date()) {
  const editableLists = new Set(lists.map((list) => list.id));
  const tasks = todos.filter((todo) => editableLists.has(todo.listId));

  const openTasks = tasks
    .filter((todo) => !todo.done)
    .sort((a, b) => {
      const first = dateInputValue(a.date) || "9999-12-31";
      const second = dateInputValue(b.date) || "9999-12-31";
      return first.localeCompare(second) || a.text.localeCompare(b.text);
    });

  const firstDay = dateInputValue(today);
  const end = new Date(today);
  end.setDate(end.getDate() + 7);
  const afterLastDay = dateInputValue(end);

  return {
    tasks,
    openTasks,
    focus: openTasks.slice(0, 3),
    upcoming: openTasks.filter((todo) => {
      const day = dateInputValue(todo.date);
      return day && day >= firstDay && day < afterLastDay;
    }),
  };
}
