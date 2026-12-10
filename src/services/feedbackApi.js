// Patient-feedback operations.
// It adds feedback for an appointment and loads feedback with patient/appointment details attached.
// Table: FEEDBACK
import { load, save, nextId } from "./db";
import { attachDetails } from "./helpers";

export async function addFeedback(appointmentId, rating, comment) {
  const db = load();
  if (db.feedback.some((f) => f.appointment_id === appointmentId)) throw new Error("Feedback already sent.");
  db.feedback.push({ id: nextId(db.feedback), appointment_id: appointmentId, rating: Number(rating), comment });
  save(db);
}

export async function getFeedback() {
  const db = load();
  return db.feedback.map((f) => ({ ...f, appointment: attachDetails(db, db.appointments.find((a) => a.id === f.appointment_id)) }));
}
