import Parse from "parse";
import { createPrivateList, joinSharedList } from "./listServices";

// Check if someone is a supervisor (Cloud Code)
export async function checkIsSupervisor() {
  return await Parse.Cloud.run("isSupervisor");
}

// Get a user's name
export function getUsername() {
  const user = Parse.User.current();

  return user ? user.get("username") : "";
}

// Allow a user to sign up and be assigned a student role
export async function signUp(username, password) {
  const user = new Parse.User();
  user.set("username", username);
  user.set("password", password);
  await user.signUp();

  const isSupervisor = await checkIsSupervisor();

  if (!isSupervisor) {
    await createPrivateList();
  }

  await joinSharedList();

  return user;
}

// Allow a user to sign in
export async function logIn(username, password) {
  const user = await Parse.User.logIn(username, password);
  await joinSharedList();
  return user;
}
