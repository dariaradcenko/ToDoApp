import parse from "parse";

export async function checkIsSupervisor() {
  return await parse.Cloud.run("isSupervisor");
}

export function getUsername() {
  const user = parse.User.current();

  return user ? user.get("username") : "";
}
