import Parse from "./parse.js";

const Question = Parse.Object.extend("Question");
const Reply = Parse.Object.extend("Reply");

// Convert Parse records into plain JS objects
function toPlainQuestion(record) {
  return {
    id: record.id,
    text: record.get("text"),
    authorName: record.get("authorName") ?? "Someone",
    createdAt: record.createdAt,
    canDelete: canWrite(record),
  };
}

// Convert Parse records into plain JS objects
function toPlainReply(record) {
  return {
    id: record.id,
    text: record.get("text"),
    authorName: record.get("authorName") ?? "Someone",
    fromSupervisor: Boolean(record.get("fromSupervisor")),
  };
}

// Manage user authorizations
function canWrite(record) {
  const user = Parse.User.current();
  const acl = record.getACL();
  if (!acl) return true;
  if (acl.getPublicWriteAccess()) return true;
  if (user && acl.getWriteAccess(user)) return true;
  return Object.entries(acl.toJSON()).some(
    ([key, access]) => key.startsWith("role:") && access.write,
  );
}

// Get the questions in order
export async function fetchQuestions() {
  const query = new Parse.Query(Question);
  query.descending("createdAt");
  const results = await query.find();
  return results.map(toPlainQuestion);
}

// Create a new question
export async function createQuestion(text) {
  const user = Parse.User.current();

  const question = new Question();
  question.set("text", text);
  question.set("authorName", user.get("username"));

  const acl = new Parse.ACL(user);
  acl.setPublicReadAccess(true);
  question.setACL(acl);

  return toPlainQuestion(await question.save());
}

// Delete a question
export async function deleteQuestion(questionId) {
  const user = Parse.User.current();
  const question = await new Parse.Query(Question).get(questionId);

  const acl = question.getACL();

  if (!user || !acl?.getWriteAccess(user)) {
    throw new Error("You can only delete your own questions.");
  }

  const query = new Parse.Query(Reply);
  query.equalTo("question", question);
  const replies = await query.find();

  await Parse.Object.destroyAll(replies);
  await question.destroy();
}

// Get replies in order
export async function fetchReplies(questionId) {
  const query = new Parse.Query(Reply);
  query.equalTo("question", Question.createWithoutData(questionId));
  query.ascending("createdAt");
  const results = await query.find();
  return results.map(toPlainReply);
}

// Create a reply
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
