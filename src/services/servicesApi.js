// Dental-service catalog operations.
// It supports active-only lists and creates or updates clinic services.
// Table: SERVICES
import { load, save, nextId } from "./db";

export async function getServices({ activeOnly = false } = {}) {
  const { services } = load();
  return activeOnly ? services.filter((s) => s.is_active) : services;
}

export async function saveService(service) {
  const db = load();
  const data = { ...service, price: Number(service.price), duration_minutes: Number(service.duration_minutes) };
  if (data.id) db.services = db.services.map((s) => (s.id === data.id ? data : s));
  else db.services.push({ ...data, id: nextId(db.services) });
  save(db);
}
