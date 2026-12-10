// Staff-account operations.
// Login checks saved credentials, while the user list and toggle function manage account access.
// Table: USERS
import { load, save } from "./db";

export async function login(email, password) {
  const u = load().users.find((x) => x.email === email.trim().toLowerCase() && x.password === password);
  if (!u) throw new Error("Wrong email or password.");
  if (u.status !== "active") throw new Error("This account is disabled.");
  return { id: u.id, full_name: u.full_name, role: u.role };
}

export async function getUsers() {
  return load().users.map(({ password, ...u }) => u);
}

export async function toggleUser(id) {
  const db = load();
  const u = db.users.find((x) => x.id === id);
  u.status = u.status === "active" ? "inactive" : "active";
  save(db);
}
