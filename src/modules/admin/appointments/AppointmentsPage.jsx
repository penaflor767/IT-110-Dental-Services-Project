// Admin appointment list.
// It loads all appointments and supports status display, filtering, sorting, and opening a record.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAppointments } from "../../../services/api";
import StatusBadge from "../../../components/StatusBadge";
import { ui } from "../../../components/ui";
import { prettyDate, prettyTime } from "../../../utils/format";

export default function AppointmentsPage() {
  const [all, setAll] = useState([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getAppointments()
      .then(setAll)
      .catch((requestError) => setError(requestError.message));
  }, []);

  const q = search.toLowerCase();
  const rows = all.filter(
    (a) => (!status || a.status === status) && (a.patient_name.toLowerCase().includes(q) || a.booking_reference.toLowerCase().includes(q))
  );

  return (
    <div className="space-y-4">
      <h1 className={ui.h1}>Appointments</h1>
      {error && <p className={ui.error}>{error}</p>}
      <div className="flex flex-wrap gap-3">
        <input placeholder="Search name or reference…" className={`${ui.input} max-w-xs`} value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className={`${ui.input} max-w-[10rem]`} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {["pending", "confirmed", "completed", "cancelled", "no_show"].map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>{["Reference", "Patient", "Service", "Date & time", "Status", ""].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3 font-mono">{a.booking_reference}</td>
                <td className="px-4 py-3">{a.patient_name}</td>
                <td className="px-4 py-3">{a.services.map((service) => service.name).join(", ")}</td>
                <td className="px-4 py-3">{prettyDate(a.appointment_date)}<br /><span className="text-slate-500">{prettyTime(a.start_time)}</span></td>
                <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                <td className="px-4 py-3"><Link to={`/admin/appointments/${a.id}`} className="text-teal-700">View</Link></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan="6" className="px-4 py-6 text-center text-slate-500">No appointments found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
