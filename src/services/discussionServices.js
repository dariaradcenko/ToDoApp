import Parse from "./parse.js";
import { fetchLists } from "./listServices.js";

// Two new tables in Back4App: Question and Reply.
const Question = Parse.Object.extend("Question");
const Reply = Parse.Object.extend("Reply");

// Discussion points belong to the thesis group's shared list,
// so they get that list's permissions.
const LIST_TYPE_FOR = { group: "shared" };

// Components get plain objects, never Parse objects (week 8).
function toPlainQuestion(record) {
  const user = Parse.User.current();
  const acl = record.getACL();
  return {
    id: record.id,
    text: record.get("text"),
    kind: record.get("kind"),
    authorName: record.get("authorName") ?? "Someone",
    // Same idea as canWrite in todoServices: only show the delete button
    // if the logged-in user wrote it AND the database lets them change it.
    canDelete: Boolean(
      user &&
        record.get("author")?.id === user.id &&
        acl &&
        (acl.getPublicWriteAccess() || acl.getWriteAccess(user)),
    ),
  };
}

function toPlainReply(record) {
  return {
    id: record.id,
    text: record.get("text"),
    authorName: record.get("authorName") ?? "Someone",
  };
}

// Every question this user is allowed to see, oldest first.
// The ACLs decide which ones come back, just like with tasks.
export async function fetchQuestions() {
  const query = new Parse.Query(Question);
  query.ascending("createdAt");
  const results = await query.find();
  return results.map(toPlainQuestion);
}

// kind is "group" (the only kind left now that supervisor questions are gone).
export async function createQuestion(text, kind) {
  const user = Parse.User.current();

  // Find the list this question belongs to: the shared group list,
  // or the supervisor list.
  const lists = await fetchLists();
  const listInfo = lists.find((list) => list.type === LIST_TYPE_FOR[kind]);
  if (!listInfo) {
    throw new Error(
      "You don't have a shared group list yet, so nobody could see this discussion point.",
    );
  }
  const list = await new Parse.Query("List").get(listInfo.id);

  const question = new Question();
  question.set("text", text);
  question.set("kind", kind);
  question.set("list", list);
  question.set("author", user);
  question.set("authorName", user.get("username"));
  // The question copies the list's permissions, the same trick createTodo uses:
  // whoever can see the list can see the question.
  // Group members can only read the shared list, so we also give the author
  // write access, otherwise they could never delete their own question.
  const acl = list.getACL()
    ? new Parse.ACL(list.getACL().toJSON())
    : new Parse.ACL();
  acl.setWriteAccess(user, true);
  question.setACL(acl);

  return toPlainQuestion(await question.save());
}

// Same as deleteTodo from the lectures, but the replies go too,
// so no replies are left behind pointing at a deleted question.
export async function deleteQuestion(questionId) {
  const question = Question.createWithoutData(questionId);
  const query = new Parse.Query(Reply);
  query.equalTo("question", question);
  const replies = await query.find();
  await Parse.Object.destroyAll(replies);
  await question.destroy();
}

// All replies to one question, oldest first.
export async function fetchReplies(questionId) {
  const query = new Parse.Query(Reply);
  query.equalTo("question", Question.createWithoutData(questionId));
  query.ascending("createdAt");
  const results = await query.find();
  return results.map(toPlainReply);
}

export async function createReply(questionId, text) {
  const user = Parse.User.current();
  const question = await new Parse.Query(Question).get(questionId);

  const reply = new Reply();
  reply.set("text", text);
  reply.set("question", question);
  reply.set("author", user);
  reply.set("authorName", user.get("username"));
  // A reply can be seen by exactly the people who can see its question.
  const acl = question.getACL();
  if (acl) reply.setACL(acl);

  return toPlainReply(await reply.save());
}
