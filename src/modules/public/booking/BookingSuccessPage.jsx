// Confirmation screen after an appointment is created.
// It reads the booking reference from the URL and shows the saved appointment details.
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { findAppointment } from "../../../services/api";
import AppointmentSummary from "../../../components/AppointmentSummary";
import { ui } from "../../../components/ui";

export default function BookingSuccessPage() {
  const { reference } = useParams();
  const { state } = useLocation();
  const [appt, setAppt] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(Boolean(state?.email));

  useEffect(() => {
    let active = true;
    setLoading(Boolean(state?.email));

    if (state?.email) {
      findAppointment(reference, state.email)
        .then((appointment) => {
          if (active) setAppt(appointment);
        })
        .catch((requestError) => {
          if (active) setError(requestError.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [reference, state]);

  if (!state?.email || !appt) {
    return (
      <div className="text-center">
        <p className="text-slate-600">
          {error ||
            (loading
              ? "Loading booking…"
              : appt
                ? ""
                : state?.email
                  ? "Booking not found."
                  : "Booking details are not available.")}
        </p>
        <Link to="/track" className="text-teal-700 underline">Look up a booking</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="text-center">
        <p className="text-4xl">✅</p>
        <h1 className={ui.h1}>You're booked!</h1>
        <p className="text-sm text-slate-500">Save your reference number. You'll need it with your email to view or cancel.</p>
        <p className="mt-3 rounded-lg bg-teal-50 py-3 text-2xl font-bold tracking-widest text-teal-700">{appt.booking_reference}</p>
      </div>
      <div className={ui.card}><AppointmentSummary appt={appt} /></div>
      <p className="text-center text-xs text-slate-500">The clinic will confirm your appointment shortly.</p>
      <div className="text-center"><Link to="/" className={ui.btnLight}>Back to home</Link></div>
    </div>
  );
}
