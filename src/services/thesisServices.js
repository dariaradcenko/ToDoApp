import Parse from "./parse.js";
import { fetchLists } from "./listServices.js";
import { dateInputValue } from "../utils/taskDates.js";

// Check that someone is logged in
export function requireUser() {
  const user = Parse.User.current();
  if (!user) throw new Error("Sign in to load or save your project online.");
  return user;
}

const Project = Parse.Object.extend("Project");
export const PROJECT_STATUSES = ["Not started", "In progress", "Completed"];

// Define the default project
export const DEFAULT_PROJECT = {
  name: "",
  title: "Children’s mental health",
  status: "In progress",
  startDate: "2026-01-06",
  deadline: "2026-06-28",
  memberCount: 3,
};

// Clean up the project data
function cleanProject(input) {
  return {
    name: input.name.trim(),
    title: input.title.trim(),
    status: input.status,
    startDate: input.startDate,
    deadline: input.deadline,
    memberCount: Number(input.memberCount),
  };
}

// Check that all the fields are filled out correctly
export function getProjectError(project) {
  if (!project.title) {
    return "Please enter your project name.";
  }
  if (!project.startDate || !project.deadline) {
    return "Please choose a start date and deadline.";
  }
  if (project.deadline <= project.startDate) {
    return "The deadline must be after the start date.";
  }
  if (!Number.isInteger(project.memberCount) || project.memberCount < 1) {
    return "The group must have at least one member. Use a whole number.";
  }
  return "";
}

// Convert Parse records into plain JS objects
function projectFromRecord(record) {
  return cleanProject({
    name: record.get("name"),
    title: record.get("title"),
    status: record.get("status"),
    startDate: dateInputValue(record.get("startDate")),
    deadline: dateInputValue(record.get("deadline")),
    memberCount: record.get("memberCount"),
  });
}

// Get the user of the project
function projectQuery(user) {
  const query = new Parse.Query(Project);
  query.equalTo("owner", user);
  return query;
}

// Load the project with errors and loading
export async function loadProject() {
  const user = requireUser();
  const record = await projectQuery(user).first();
  if (!record) return { ...DEFAULT_PROJECT };
  const project = projectFromRecord(record);
  if (getProjectError(project)) throw new Error("Invalid saved project");
  return project;
}

// Save the project
export async function saveProject(input) {
  const project = cleanProject(input);
  const error = getProjectError(project);
  if (error) throw new Error(error);

  const user = requireUser();
  let record = await projectQuery(user).first();
  if (!record) {
    record = new Project();
    record.set("owner", user);
    record.setACL(new Parse.ACL(user));
  }
  record.set("name", project.name);
  record.set("title", project.title);
  record.set("status", project.status);
  record.set("startDate", new Date(`${project.startDate}T12:00:00`));
  record.set("deadline", new Date(`${project.deadline}T12:00:00`));
  record.set("memberCount", project.memberCount);

  await record.save();
  return projectFromRecord(record);
}

// Check permissions for editing the project
function canWrite(record) {
  const acl = record.getACL();
  if (!acl) return true;
  const user = Parse.User.current();
  return (
    acl.getPublicWriteAccess() || Boolean(user && acl.getWriteAccess(user))
  );
}

// Get the homepage data
export async function fetchHomepageTaskData() {
  const lists = await fetchLists();
  const TodoItem = Parse.Object.extend("TodoItem");
  const List = Parse.Object.extend("List");
  const groups = await Promise.all(
    lists.map(async (list) => {
      const query = new Parse.Query(TodoItem);
      query.equalTo("list", List.createWithoutData(list.id));
      query.ascending("createdAt");
      const records = await query.find();
      return records.map((record) => ({
        id: record.id,
        text: record.get("text") ?? "Untitled task",
        done: Boolean(record.get("done")),
        date: record.get("date")?.toISOString() ?? null,
        listId: list.id,
        listType: list.type,
        canWrite: canWrite(record),
      }));
    }),
  );
  return { lists, todos: groups.flat() };
}
