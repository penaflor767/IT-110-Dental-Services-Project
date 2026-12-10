// Payment recording operations.
// Each payment stores the appointment, amount, method, recorder, and timestamp.
// Table: PAYMENTS
import { load, save, nextId } from "./db";
import { nowStr } from "../utils/format";

export async function recordPayment(appointmentId, { amount, payment_method }, userId) {
  const db = load();
  db.payments.push({
    id: nextId(db.payments),
    appointment_id: Number(appointmentId),
    amount: Number(amount),
    payment_method,
    payment_status: "paid",
    paid_at: nowStr(),
    recorded_by: userId,
  });
  save(db);
}
