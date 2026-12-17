// Admin overview page.
// It summarizes current appointments and clinic totals, with links for quick navigation.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getStats, getUpcomingAppointments } from "../../../services/api";
import StatusBadge from "../../../components/StatusBadge";
import { ui } from "../../../components/ui";
import { peso, prettyDate, prettyTime } from "../../../utils/format";

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [upcoming, setUpcoming] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getStats(), getUpcomingAppointments()])
      .then(([dashboardStats, appointments]) => {
        setStats(dashboardStats);
        setUpcoming(appointments);
      })
      .catch((requestError) => setError(requestError.message));
  }, []);

  if (error) return <p className={ui.error}>{error}</p>;
  if (!stats) return null;
  const cards = [
    ["Today's appointments", stats.today],
    ["Pending", stats.pending],
    ["Revenue (paid)", peso(stats.revenue)],
    ["Average rating", stats.rating],
  ];

  return (
    <div className="space-y-6">
      <h1 className={ui.h1}>Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={label} className={ui.card}>
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-1 text-2xl font-bold text-slate-800">{value}</p>
          </div>
        ))}
      </div>

      <div className={ui.card}>
        <h2 className="mb-3 font-semibold text-slate-800">Upcoming appointments</h2>
        {upcoming.length === 0 && <p className="text-sm text-slate-500">Nothing scheduled.</p>}
        <ul className="divide-y divide-slate-100">
          {upcoming.map((a) => (
            <li key={a.id} className="flex items-center justify-between py-2 text-sm">
              <div>
                <Link to={`/admin/appointments/${a.id}`} className="font-medium text-teal-700">{a.patient_name}</Link>
                <p className="text-slate-500">{a.services.map((service) => service.name).join(", ")} · {prettyDate(a.appointment_date)} {prettyTime(a.start_time)}</p>
              </div>
              <StatusBadge status={a.status} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
