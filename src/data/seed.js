// Initial local-database sample data.
// These records let the website work without a real server and reset to known demo values.
// Starter data shaped exactly like the ERD tables.
import { todayStr } from "../utils/format";

const addDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString("en-CA");
};

export const seed = () => ({
  services: [
    { id: 1, name: "Dental Check-up & Consultation", price: 500, duration_minutes: 30, is_active: true },
    { id: 2, name: "Teeth Cleaning (Oral Prophylaxis)", price: 1000, duration_minutes: 60, is_active: true },
    { id: 3, name: "Tooth Extraction", price: 1500, duration_minutes: 60, is_active: true },
    { id: 4, name: "Dental Filling", price: 1200, duration_minutes: 60, is_active: true },
    { id: 5, name: "Teeth Whitening", price: 5000, duration_minutes: 90, is_active: true },
  ],
  users: [
    { id: 1, full_name: "Dr. Admin", email: "admin@jumawandental.com", password: "admin123", role: "admin", status: "active" },
    { id: 2, full_name: "Front Desk Staff", email: "staff@jumawandental.com", password: "staff123", role: "staff", status: "active" },
  ],
  appointments: [
    {
      id: 1, booking_reference: "DNT-DEMO01", patient_name: "Maria Santos", email: "maria@example.com", phone: "09171234567",
      service_id: 2, appointment_date: addDays(-3), start_time: "10:00", end_time: "11:00", status: "completed", service_price_at_booking: 1000,
    },
    {
      id: 2, booking_reference: "DNT-DEMO02", patient_name: "Juan Dela Cruz", email: "juan@example.com", phone: "09181234567",
      service_id: 1, appointment_date: todayStr(), start_time: "16:00", end_time: "16:30", status: "pending", service_price_at_booking: 500,
    },
  ],
  appointment_logs: [
    { id: 1, appointment_id: 1, changed_by: 2, old_status: "pending", new_status: "confirmed", description: "Confirmed by phone", created_at: new Date().toISOString() },
    { id: 2, appointment_id: 1, changed_by: 1, old_status: "confirmed", new_status: "completed", description: "Treatment done", created_at: new Date().toISOString() },
  ],
  payments: [
    { id: 1, appointment_id: 1, amount: 1000, payment_method: "cash", payment_status: "paid", paid_at: new Date().toISOString(), recorded_by: 2 },
  ],
  feedback: [{ id: 1, appointment_id: 1, rating: 5, comment: "Very gentle and friendly staff!" }],
});
