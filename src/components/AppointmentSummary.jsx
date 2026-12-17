// A reusable appointment card used on success, tracking, and admin detail screens.
// Formatting helpers keep currency, dates, and times consistent everywhere.
import StatusBadge from "./StatusBadge";
import { peso, prettyDate, prettyTime } from "../utils/format";

// Reused by the success page, the track page, and the admin detail page.
export default function AppointmentSummary({ appt }) {
  const rows = [
    ["Reference", appt.booking_reference],
    ["Patient", appt.patient_name],
    ["Email", appt.email],
    ["Phone", appt.phone],
    ["Services", appt.services.map((service) => service.name).join(", ")],
    ["Date", prettyDate(appt.appointment_date)],
    ["Time", `${prettyTime(appt.start_time)} – ${prettyTime(appt.end_time)}`],
    ["Price", peso(appt.service_price_at_booking)],
  ];
  return (
    <dl className="divide-y divide-slate-100 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4 py-2">
          <dt className="text-slate-500">{k}</dt>
          <dd className="text-right font-medium text-slate-800">{v}</dd>
        </div>
      ))}
      <div className="flex justify-between py-2">
        <dt className="text-slate-500">Status</dt>
        <dd><StatusBadge status={appt.status} /></dd>
      </div>
    </dl>
  );
}
