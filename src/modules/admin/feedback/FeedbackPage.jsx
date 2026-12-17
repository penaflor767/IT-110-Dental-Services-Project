// Admin feedback review page.
// It loads submitted patient ratings/comments and presents ratings as visual stars.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getFeedback } from "../../../services/api";
import Stars from "../../../components/Stars";
import { ui } from "../../../components/ui";

export default function FeedbackPage() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    getFeedback()
      .then(setItems)
      .catch((requestError) => setError(requestError.message));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className={ui.h1}>Patient Feedback</h1>
      {error && <p className={ui.error}>{error}</p>}
      {items.length === 0 && <p className="text-sm text-slate-500">No feedback yet.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((f) => (
          <div key={f.id} className={ui.card}>
            <Stars value={f.rating} />
            <p className="mt-2 text-sm text-slate-700">{f.comment || <i className="text-slate-400">No comment</i>}</p>
            <p className="mt-3 text-xs text-slate-500">
              {f.appointment.patient_name} · {f.appointment.services.map((service) => service.name).join(", ")} ·{" "}
              <Link to={`/admin/appointments/${f.appointment.id}`} className="text-teal-700">{f.appointment.booking_reference}</Link>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
