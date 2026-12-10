// Appointment data operations.
// These functions calculate available time slots and create, find, list, or change appointments.
// Tables: APPOINTMENTS + APPOINTMENT_LOGS
import { load, save, nextId } from "./db";
import { addLog, attachDetails } from "./helpers";
import { CLINIC, STATUS, NEXT_STATUS } from "../utils/constants";
import { toMinutes, toTime, todayStr } from "../utils/format";

const normalizeServiceIds = (serviceIds) =>
  [...new Set((Array.isArray(serviceIds) ? serviceIds : [serviceIds]).map(Number))];

const isValidDate = (date) => {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const [year, month, day] = date.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
};

/* ----- time slots (calculated, not stored) ----- */
export async function getSlots(date, serviceIds, excludeAppointmentId = null) {
  const db = load();
  const ids = normalizeServiceIds(serviceIds);
  const services = ids.map((id) => db.services.find((s) => s.id === id));
  if (!ids.length || services.some((service) => !service) || !isValidDate(date) || new Date(date + "T00:00").getDay() === 0) return []; // closed Sundays

  const busy = db.appointments.filter(
    (a) => a.id !== Number(excludeAppointmentId) && a.appointment_date === date && a.status !== STATUS.CANCELLED
  );
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const duration = services.reduce((total, service) => total + Number(service.duration_minutes), 0);
  const slots = [];

  for (let s = toMinutes(CLINIC.open); s + duration <= toMinutes(CLINIC.close); s += CLINIC.stepMinutes) {
    const e = s + duration;
    const overlaps = busy.some((a) => s < toMinutes(a.end_time) && e > toMinutes(a.start_time));
    const past = date === todayStr() && s <= nowMin;
    slots.push({ start: toTime(s), end: toTime(e), available: !overlaps && !past });
  }
  return slots;
}

/* ----- appointments ----- */
const makeReference = (appointments) => {
  let ref;
  do ref = "DNT-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  while (appointments.some((a) => a.booking_reference === ref));
  return ref;
};

export async function createAppointment(form) {
  const db = load();
  const serviceIds = normalizeServiceIds(form.service_ids || form.service_id);
  const services = serviceIds.map((id) => db.services.find((s) => s.id === id && s.is_active));
  if (!serviceIds.length || services.some((service) => !service)) {
    throw new Error("Choose one or more active services.");
  }
  if (!isValidDate(form.appointment_date) || form.appointment_date < todayStr()) {
    throw new Error("Choose a valid appointment date that is not in the past.");
  }

  const slots = await getSlots(form.appointment_date, serviceIds);
  const slot = slots.find((s) => s.available);
  if (!slot) throw new Error("No unoccupied time fits all selected services on this date.");

  const appt = {
    id: nextId(db.appointments),
    booking_reference: makeReference(db.appointments),
    patient_name: form.patient_name.trim(),
    email: form.email.trim().toLowerCase(),
    phone: form.phone.trim(),
    service_id: serviceIds[0],
    service_ids: serviceIds,
    appointment_date: form.appointment_date,
    start_time: slot.start,
    end_time: slot.end,
    status: STATUS.PENDING,
    service_price_at_booking: services.reduce((total, service) => total + Number(service.price), 0),
  };
  db.appointments.push(appt);
  addLog(db, appt.id, null, null, STATUS.PENDING, "Booked online by patient");
  save(db);
  return appt;
}

export async function findAppointment(reference, email) {
  const db = load();
  const a = db.appointments.find(
    (x) => x.booking_reference === reference.trim().toUpperCase() && x.email === email.trim().toLowerCase()
  );
  return a ? attachDetails(db, a) : null;
}

export async function getAppointments() {
  const db = load();
  return db.appointments
    .map((a) => attachDetails(db, a))
    .sort((a, b) => (b.appointment_date + b.start_time).localeCompare(a.appointment_date + a.start_time));
}

export async function getAppointment(id) {
  const db = load();
  const a = db.appointments.find((x) => x.id === Number(id));
  return a ? attachDetails(db, a) : null;
}

// userId = null means the patient did it (guest, no account)
export async function changeStatus(id, newStatus, userId = null, description = "") {
  const db = load();
  const appt = db.appointments.find((a) => a.id === Number(id));
  if (!NEXT_STATUS[appt.status].includes(newStatus)) throw new Error("This status change is not allowed.");
  addLog(db, appt.id, userId, appt.status, newStatus, description);
  appt.status = newStatus;
  save(db);
}

export async function rescheduleAppointment(id, date, startTime, userId) {
  const db = load();
  const appt = db.appointments.find((a) => a.id === Number(id));
  if (!appt) throw new Error("Appointment not found.");
  if (!["pending", "confirmed"].includes(appt.status)) {
    throw new Error("Only pending or confirmed appointments can be rescheduled.");
  }
  if (!date || date < todayStr() || Number.isNaN(new Date(date + "T00:00").getTime())) {
    throw new Error("Choose a valid date that is not in the past.");
  }
  if (date === appt.appointment_date && startTime === appt.start_time) {
    throw new Error("Choose a different date or time.");
  }

  const slots = await getSlots(date, appt.service_ids || [appt.service_id], appt.id);
  const slot = slots.find((s) => s.start === startTime && s.available);
  if (!slot) throw new Error("That time slot is no longer available. Choose another slot.");

  const previousSchedule = `${appt.appointment_date} ${appt.start_time}`;
  appt.appointment_date = date;
  appt.start_time = slot.start;
  appt.end_time = slot.end;
  addLog(db, appt.id, userId, appt.status, appt.status, `Rescheduled from ${previousSchedule} to ${date} ${slot.start}`);
  save(db);
}
