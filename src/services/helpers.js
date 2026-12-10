// Cross-table helper functions for the local API.
// They append audit logs and join related records so pages receive complete objects.
// Shared helpers used by several API files.
import { nextId } from "./db";
import { nowStr } from "../utils/format";

export function addLog(db, appointment_id, changed_by, old_status, new_status, description) {
  db.appointment_logs.push({
    id: nextId(db.appointment_logs), appointment_id, changed_by, old_status, new_status, description, created_at: nowStr(),
  });
}

// Join the related tables so pages get everything in one object
export function attachDetails(db, a) {
  const serviceIds = a.service_ids || [a.service_id];
  const services = serviceIds.map((id) => db.services.find((s) => s.id === id)).filter(Boolean);
  return {
    ...a,
    service: services[0],
    services,
    payments: db.payments.filter((p) => p.appointment_id === a.id),
    feedback: db.feedback.find((f) => f.appointment_id === a.id) || null,
    logs: db.appointment_logs
      .filter((l) => l.appointment_id === a.id)
      .map((l) => ({ ...l, user: db.users.find((u) => u.id === l.changed_by) }))
      .sort((x, y) => y.id - x.id),
  };
}
