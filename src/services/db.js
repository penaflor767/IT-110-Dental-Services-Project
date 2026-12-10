// Browser-local database adapter.
// load() returns demo data on the first visit; save() writes all table changes to localStorage.
// Tiny "database" kept in localStorage so the app runs without a backend.
// Replace the functions in api.js with fetch() calls when you build the real API.
import { seed } from "../data/seed";

const KEY = "dental_db_v1";

export function load() {
  const raw = localStorage.getItem(KEY);
  if (raw) {
    const db = JSON.parse(raw);
    const seededUsers = seed().users;
    let usersChanged = false;

    seededUsers.forEach((seededUser) => {
      if (!Array.isArray(db.users)) db.users = [];
      const savedUser = db.users.find((user) => user.id === seededUser.id);
      if (savedUser) {
        if (savedUser.email !== seededUser.email || savedUser.password !== seededUser.password) {
          savedUser.email = seededUser.email;
          savedUser.password = seededUser.password;
          usersChanged = true;
        }
      } else {
        db.users.push(seededUser);
        usersChanged = true;
      }
    });

    if (usersChanged) save(db);
    return db;
  }
  const fresh = seed();
  save(fresh);
  return fresh;
}

export const save = (db) => localStorage.setItem(KEY, JSON.stringify(db));

export const nextId = (rows) => rows.reduce((max, r) => Math.max(max, r.id), 0) + 1;

export const resetDb = () => localStorage.removeItem(KEY);
