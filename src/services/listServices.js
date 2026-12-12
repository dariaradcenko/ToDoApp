import Parse from "parse";

const List = Parse.Object.extend("List");
const ListMember = Parse.Object.extend("ListMember");

// Only allow students to access the shared list (Cloud Code)
export async function joinSharedList() {
  return await Parse.Cloud.run("joinSharedList");
}

// Get the user's lists
export async function fetchLists() {
  const user = Parse.User.current();

  const privateQuery = new Parse.Query(List);
  privateQuery.equalTo("owner", user);
  privateQuery.equalTo("type", "private");
  const privateLists = await privateQuery.find();

  const memberQuery = new Parse.Query(ListMember);
  memberQuery.equalTo("user", user);
  memberQuery.include("list");
  const memberships = await memberQuery.find();

  const sharedLists = memberships
    .map((member) => member.get("list"))
    .filter((list) => list && list.get("type") === "shared");

  const results = [...privateLists, ...sharedLists];
  const listOrder = { private: 1, shared: 2 };

  return results
    .map((list) => ({
      id: list.id,
      name: list.get("name"),
      type: list.get("type"),
    }))
    .sort((a, b) => {
      return listOrder[a.type] - listOrder[b.type];
    });
}

// Create a private list for every user
export async function createPrivateList() {
  const user = Parse.User.current();

  const query = new Parse.Query(List);
  query.equalTo("owner", user);
  query.equalTo("type", "private");

  const existing = await query.first();

  if (existing) return existing;

  const list = new List();

  list.set("name", "My Tasks");
  list.set("type", "private");
  list.set("owner", user);

  list.setACL(new Parse.ACL(user));

  return await list.save();
}
