// Detailed staff view of one appointment.
// It can change status, record a payment, and display the patient, service, and history.
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { changeStatus, getAppointment, getSlots, recordPayment, rescheduleAppointment } from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";
import AppointmentSummary from "../../../components/AppointmentSummary";
import StatusBadge from "../../../components/StatusBadge";
import Stars from "../../../components/Stars";
import { ui } from "../../../components/ui";
import { NEXT_STATUS, PAYMENT_METHODS } from "../../../utils/constants";
import { peso, prettyTime, todayStr } from "../../../utils/format";

export default function AppointmentDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [appt, setAppt] = useState(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pay, setPay] = useState({ amount: "", payment_method: "cash" });
  const [schedule, setSchedule] = useState({ date: "", startTime: "" });
  const [slots, setSlots] = useState([]);
  const [scheduleError, setScheduleError] = useState("");
  const [savingSchedule, setSavingSchedule] = useState(false);

  const reload = async () => {
    setError("");
    try {
      const appointment = await getAppointment(id);
      setAppt(appointment);
      setPay((current) => ({ ...current, amount: appointment.service_price_at_booking }));
      setSchedule({ date: appointment.appointment_date, startTime: appointment.start_time });
    } catch (requestError) {
      setError(requestError.message);
    }
  };
  useEffect(() => { reload(); }, [id]);
  useEffect(() => {
    if (!appt || !schedule.date || !["pending", "confirmed"].includes(appt.status)) {
      setSlots([]);
      return;
    }
    getSlots(schedule.date, appt.service_ids || [appt.service_id], appt.id)
      .then(setSlots)
      .catch((err) => setScheduleError(err.message));
  }, [schedule.date, appt?.id, appt?.service_ids, appt?.service_id, appt?.status]);

  if (!appt) return error ? <p className={ui.error}>{error}</p> : <p>Loading…</p>;

  const move = async (status) => {
    setError("");
    try {
      await changeStatus(appt.id, status, user.id, note);
      setNote("");
      reload();
    } catch (err) { setError(err.message); }
  };

  const submitPayment = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await recordPayment(appt.id, pay, user.id);
      await reload();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const submitReschedule = async (e) => {
    e.preventDefault();
    setScheduleError("");
    setSavingSchedule(true);
    try {
      await rescheduleAppointment(appt.id, schedule.date, schedule.startTime, user.id);
      await reload();
    } catch (err) {
      setScheduleError(err.message);
    } finally {
      setSavingSchedule(false);
    }
  };

  const alreadyPaid = appt.payments.some((p) => p.payment_status === "paid");
  const canPay = ["confirmed", "completed"].includes(appt.status) && !alreadyPaid;

  return (
    <div className="space-y-4">
      <Link to="/admin/appointments" className="text-sm text-teal-700">← Back to appointments</Link>
      <h1 className={ui.h1}>Appointment {appt.booking_reference}</h1>
      {error && <p className={ui.error}>{error}</p>}

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Left column: details + status actions */}
        <div className="space-y-4">
          <div className={ui.card}><AppointmentSummary appt={appt} /></div>

          {NEXT_STATUS[appt.status].length > 0 && (
            <div className={`${ui.card} space-y-3`}>
              <h2 className="font-semibold text-slate-800">Update status</h2>
              <input placeholder="Note (optional)" className={ui.input} value={note} onChange={(e) => setNote(e.target.value)} />
              <div className="flex flex-wrap gap-2">
                {NEXT_STATUS[appt.status].map((s) => (
                  <button key={s} onClick={() => move(s)} className={s === "cancelled" || s === "no_show" ? ui.btnDanger : ui.btn}>
                    Mark {s.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>
          )}

          {["pending", "confirmed"].includes(appt.status) && (
            <form onSubmit={submitReschedule} className={`${ui.card} space-y-3`}>
              <div>
                <h2 className="font-semibold text-slate-800">Reschedule appointment</h2>
                <p className="mt-1 text-sm text-slate-500">Choose a new date and available time. The service and booking price will stay the same.</p>
              </div>
              <div>
                <label htmlFor="reschedule-date" className={ui.label}>New date</label>
                <input
                  id="reschedule-date"
                  required
                  type="date"
                  min={todayStr()}
                  className={ui.input}
                  value={schedule.date}
                  onChange={(e) => {
                    setSchedule({ date: e.target.value, startTime: "" });
                    setScheduleError("");
                  }}
                />
              </div>
              {schedule.date && (
                <div>
                  <p className={`${ui.label} mb-2`}>Available time</p>
                  {slots.length === 0 ? (
                    <p className="text-sm text-slate-500">No appointment times are available on this date.</p>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {slots.map((slot) => (
                        <button
                          key={slot.start}
                          type="button"
                          disabled={!slot.available || savingSchedule}
                          aria-pressed={schedule.startTime === slot.start}
                          onClick={() => setSchedule((current) => ({ ...current, startTime: slot.start }))}
                          className={`rounded-lg border px-2 py-2 text-sm ${
                            schedule.startTime === slot.start
                              ? "border-teal-600 bg-teal-600 text-white"
                              : slot.available
                              ? "border-slate-300 bg-white hover:border-teal-600"
                              : "cursor-not-allowed border-slate-100 bg-slate-100 text-slate-400 line-through"
                          }`}
                        >
                          {prettyTime(slot.start)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {scheduleError && <p className={ui.error}>{scheduleError}</p>}
              <button
                disabled={savingSchedule || !schedule.startTime || (schedule.date === appt.appointment_date && schedule.startTime === appt.start_time)}
                className={ui.btn}
              >
                {savingSchedule ? "Saving…" : "Save new schedule"}
              </button>
            </form>
          )}
        </div>

        {/* Right column: payments, feedback, history */}
        <div className="space-y-4">
          <div className={ui.card}>
            <h2 className="mb-2 font-semibold text-slate-800">Payments</h2>
            {appt.payments.map((p) => (
              <p key={p.id} className="flex items-center justify-between text-sm">
                <span>{peso(p.amount)} · {p.payment_method} · {new Date(p.paid_at).toLocaleDateString()}</span>
                <StatusBadge status={p.payment_status} />
              </p>
            ))}
            {appt.payments.length === 0 && <p className="text-sm text-slate-500">No payment recorded yet.</p>}
            {canPay && (
              <form onSubmit={submitPayment} className="mt-3 flex flex-wrap items-end gap-2">
                <input required type="number" min="0" step="0.01" className={`${ui.input} w-28`} value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} />
                <select className={`${ui.input} w-28`} value={pay.payment_method} onChange={(e) => setPay({ ...pay, payment_method: e.target.value })}>
                  {PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}
                </select>
                <button className={ui.btn}>Record payment</button>
              </form>
            )}
          </div>

          {appt.feedback && (
            <div className={ui.card}>
              <h2 className="mb-1 font-semibold text-slate-800">Patient feedback</h2>
              <Stars value={appt.feedback.rating} />
              <p className="mt-1 text-sm text-slate-600">{appt.feedback.comment}</p>
            </div>
          )}

          <div className={ui.card}>
            <h2 className="mb-2 font-semibold text-slate-800">History</h2>
            <ul className="space-y-2 text-sm">
              {appt.logs.map((l) => (
                <li key={l.id} className="border-l-2 border-teal-600 pl-3">
                  <p className="font-medium capitalize">
                    {l.old_status === l.new_status && (l.description || "").startsWith("Rescheduled from ")
                      ? "Appointment rescheduled"
                      : `${(l.old_status || "new").replace("_", " ")} → ${l.new_status.replace("_", " ")}`}
                  </p>
                  <p className="text-slate-500">
                    {l.user ? l.user.full_name : "Patient"} · {new Date(l.created_at).toLocaleString()}
                    {l.description && ` · ${l.description}`}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
