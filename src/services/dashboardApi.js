// Dashboard summary calculations.
// It combines appointments and patients from the local database into counts for the admin page.
// Numbers for the admin dashboard (calculated from several tables)
import { load } from "./db";
import { STATUS } from "../utils/constants";
import { todayStr } from "../utils/format";

export async function getStats() {
  const db = load();
  const today = todayStr();
  const ratings = db.feedback.map((f) => f.rating);
  return {
    today: db.appointments.filter((a) => a.appointment_date === today && a.status !== STATUS.CANCELLED).length,
    pending: db.appointments.filter((a) => a.status === STATUS.PENDING).length,
    revenue: db.payments.filter((p) => p.payment_status === "paid").reduce((sum, p) => sum + p.amount, 0),
    rating: ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : "–",
  };
}
