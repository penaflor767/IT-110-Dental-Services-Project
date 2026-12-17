// Converts an appointment status into a small colored label for tables and details.
const colors = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-slate-200 text-slate-600",
  no_show: "bg-red-100 text-red-700",
  paid: "bg-green-100 text-green-800",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${colors[status]}`}>
      {status.replace("_", " ")}
    </span>
  );
}
