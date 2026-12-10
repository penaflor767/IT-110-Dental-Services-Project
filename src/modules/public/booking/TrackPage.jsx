// Patient appointment lookup and feedback screen.
// A reference plus matching email identifies the booking; users can then cancel or submit a rating.
import { useState } from "react";
import { addFeedback, changeStatus, findAppointment } from "../../../services/api";
import AppointmentSummary from "../../../components/AppointmentSummary";
import Stars from "../../../components/Stars";
import { ui } from "../../../components/ui";
import { peso } from "../../../utils/format";

export default function TrackPage() {
  const [lookup, setLookup] = useState({ reference: "", email: "" });
  const [appt, setAppt] = useState(null);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState({ rating: 5, comment: "" });

  const reload = () => findAppointment(lookup.reference, lookup.email).then(setAppt);

  const search = async (e) => {
    e.preventDefault();
    setError("");
    const found = await findAppointment(lookup.reference, lookup.email);
    setAppt(found);
    if (!found) setError("No booking found. Check your reference number and email.");
  };

  const cancel = async () => {
    if (!window.confirm("Cancel this appointment?")) return;
    await changeStatus(appt.id, "cancelled", null, "Cancelled by patient");
    reload();
  };

  const sendFeedback = async (e) => {
    e.preventDefault();
    await addFeedback(appt.id, feedback.rating, feedback.comment);
    reload();
  };

  const canCancel = ["pending", "confirmed"].includes(appt?.status);

  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className={ui.h1}>Find My Booking</h1>

      <form onSubmit={search} className={`${ui.card} space-y-3`}>
        <div>
          <label className={ui.label}>Reference number</label>
          <input required placeholder="DNT-XXXXXX" className={ui.input} value={lookup.reference} onChange={(e) => setLookup({ ...lookup, reference: e.target.value })} />
        </div>
        <div>
          <label className={ui.label}>Email used when booking</label>
          <input required type="email" className={ui.input} value={lookup.email} onChange={(e) => setLookup({ ...lookup, email: e.target.value })} />
        </div>
        <button className={ui.btn}>Search</button>
        <p className="text-xs text-slate-400">Demo: DNT-DEMO02 / juan@example.com</p>
      </form>

      {error && <p className={ui.error}>{error}</p>}

      {appt && (
        <>
          <div className={ui.card}>
            <AppointmentSummary appt={appt} />
            {appt.payments.map((p) => (
              <p key={p.id} className="mt-2 text-sm text-green-700">Paid {peso(p.amount)} via {p.payment_method}</p>
            ))}
            {canCancel && <button onClick={cancel} className={`${ui.btnDanger} mt-4`}>Cancel appointment</button>}
          </div>

          {appt.status === "completed" && (
            <div className={ui.card}>
              <h2 className="mb-2 font-semibold text-slate-800">Your feedback</h2>
              {appt.feedback ? (
                <div className="text-sm">
                  <Stars value={appt.feedback.rating} />
                  <p className="mt-1 text-slate-600">{appt.feedback.comment}</p>
                </div>
              ) : (
                <form onSubmit={sendFeedback} className="space-y-3">
                  <select className={ui.input} value={feedback.rating} onChange={(e) => setFeedback({ ...feedback, rating: e.target.value })}>
                    {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 && "s"}</option>)}
                  </select>
                  <textarea rows="3" placeholder="How was your visit?" className={ui.input} value={feedback.comment} onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })} />
                  <button className={ui.btn}>Send feedback</button>
                </form>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
