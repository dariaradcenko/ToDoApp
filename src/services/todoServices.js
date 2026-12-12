import parse from "parse";

const TodoItem = Parse.Object.extend("TodoItem");

// Convert Parse records into plain JS objects
function toPlainObjectItem(parseObject) {
  const user = Parse.User.current();
  const acl = parseObject.getACL();

  return {
    id: parseObject.id,
    text: parseObject.get("text"),
    done: parseObject.get("done"),
    date: parseObject.get("date"),
    prio: parseObject.get("prio"),
    authorName: parseObject.get("authorName"),

    canWrite: Boolean(
      user && acl && (acl.getPublicWriteAccess() || acl.getWriteAccess(user)),
    ),
  };
}

// Get tasks
export async function fetchTodos(listId) {
  const query = new Parse.Query(TodoItem);

  const List = Parse.Object.extend("List");
  const list = List.createWithoutData(listId);

  query.equalTo("list", list);
  query.ascending("createdAt");

  const results = await query.find();
  return results.map(toPlainObjectItem);
}

// Create a new task
export async function createTodo(text, date, prio, listId) {
  const item = new TodoItem();
  const List = Parse.Object.extend("List");
  const query = new Parse.Query(List);
  const list = await query.get(listId);
  const user = Parse.User.current();
  item.set("text", text);
  item.set("done", false);
  item.set("date", date ? new Date(`${date}T12:00:00`) : null);
  item.set("prio", prio);
  item.set("list", list);
  item.set("authorName", user.get("username"));
  item.setACL(list.getACL());
  return toPlainObjectItem(await item.save());
}

// Check task on the private list
export async function setTodoDone(id, done) {
  const item = TodoItem.createWithoutData(id);
  item.set("done", done);
  return toPlainObjectItem(await item.save());
}

// Check task on the shared list (Cloud Code)
export async function setSharedTodoDone(id, done) {
  return await Parse.Cloud.run("setSharedTodoDone", {
    id,
    done,
  });
}

// Delete task on the private list
export async function deleteTodo(id) {
  const item = TodoItem.createWithoutData(id);
  await item.destroy();
}

// Delete task on the shared list (Cloud Code)
export async function deleteSharedTodo(id) {
  return await Parse.Cloud.run("deleteSharedTodo", {
    id,
  });
}
