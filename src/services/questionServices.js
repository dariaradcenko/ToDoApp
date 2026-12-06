import Parse from "./parse.js";
import { fetchLists } from "./listServices.js";

// Two tables in Back4App: Question and Reply.
const Question = Parse.Object.extend("Question");
const Reply = Parse.Object.extend("Reply");

// Info from week 8 of the course
function toPlainQuestion(record) {
  return {
    id: record.id,
    text: record.get("text"),
    authorName: record.get("authorName") ?? "Someone",
    createdAt: record.createdAt,
    canDelete: canWrite(record),
  };
}

function toPlainReply(record) {
  return {
    id: record.id,
    text: record.get("text"),
    authorName: record.get("authorName") ?? "Someone",
    fromSupervisor: Boolean(record.get("fromSupervisor")),
  };
}

// Same idea as canWrite in todoServices: can the logged-in user change this?
function canWrite(record) {
  const user = Parse.User.current();
  const acl = record.getACL();
  if (!acl) return true; // no ACL means everyone may change it
  if (acl.getPublicWriteAccess()) return true;
  if (user && acl.getWriteAccess(user)) return true;
  return Object.entries(acl.toJSON()).some(
    ([key, access]) => key.startsWith("role:") && access.write,
  );
}

function aclForEveryoneOnList(list, user) {
  const listAcl = list.getACL();
  if (!listAcl) return null;

  const acl = new Parse.ACL(listAcl.toJSON());
  for (const [key, access] of Object.entries(listAcl.toJSON())) {
    if (key === "*" || !access.read) continue; // never give the public write access
    if (key.startsWith("role:")) {
      acl.setRoleWriteAccess(key.slice("role:".length), true);
    } else {
      acl.setWriteAccess(key, true);
    }
  }
  acl.setWriteAccess(user, true);
  return acl;
}

async function findSupervisorList() {
  const lists = await fetchLists();
  const listInfo = lists.find((list) => list.type === "supervisor");
  if (!listInfo) {
    throw new Error(
      "There is no supervisor list yet, so your supervisor couldn't see this question.",
    );
  }
  return await new Parse.Query("List").get(listInfo.id);
}

// Every question for the supervisor that this user is allowed to see, newest first.
export async function fetchQuestions() {
  const query = new Parse.Query(Question);
  query.equalTo("kind", "supervisor");
  query.descending("createdAt");
  const results = await query.find();
  return results.map(toPlainQuestion);
}

export async function createQuestion(text) {
  const user = Parse.User.current();
  const list = await findSupervisorList();

  const question = new Question();
  question.set("text", text);
  question.set("kind", "supervisor");
  question.set("list", list);
  question.set("author", user);
  question.set("authorName", user.get("username"));
  const acl = aclForEveryoneOnList(list, user);
  if (acl) question.setACL(acl);

  return toPlainQuestion(await question.save());
}

// Same as deleteTodo from the lectures
export async function deleteQuestion(questionId) {
  const question = Question.createWithoutData(questionId);
  await question.destroy();

  try {
    const query = new Parse.Query(Reply);
    query.equalTo("question", question);
    await Parse.Object.destroyAll(await query.find());
  } catch (error) {
    console.error("Could not delete all replies:", error);
  }
}

// The older reply to a question appears first
export async function fetchReplies(questionId) {
  const query = new Parse.Query(Reply);
  query.equalTo("question", Question.createWithoutData(questionId));
  query.ascending("createdAt");
  const results = await query.find();
  return results.map(toPlainReply);
}

export async function createReply(questionId, text, fromSupervisor) {
  const user = Parse.User.current();
  const question = await new Parse.Query(Question).get(questionId);

  const reply = new Reply();
  reply.set("text", text);
  reply.set("question", question);
  reply.set("author", user);
  reply.set("authorName", user.get("username"));
  reply.set("fromSupervisor", Boolean(fromSupervisor));
  const acl = question.getACL();
  if (acl) reply.setACL(acl);

  return toPlainReply(await reply.save());
}
