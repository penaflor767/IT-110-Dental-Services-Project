// Admin service management page.
// It loads the service catalog and opens the form to add or edit a service.
import { useEffect, useState } from "react";
import { getServices, saveService } from "../../../services/api";
import { ui } from "../../../components/ui";
import { peso } from "../../../utils/format";

const empty = { name: "", price: "", duration_minutes: 30, is_active: true };

export default function ServicesAdminPage() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  const reload = () =>
    getServices()
      .then(setServices)
      .catch((requestError) => setError(requestError.message));
  useEffect(() => { reload(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await saveService(form);
      setForm(empty);
      await reload();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const toggle = async (service) => {
    setError("");
    try {
      await saveService({ ...service, is_active: !service.is_active });
      await reload();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className={ui.h1}>Services</h1>
      {error && <p className={ui.error}>{error}</p>}

      <form onSubmit={submit} className={`${ui.card} grid items-end gap-3 sm:grid-cols-5`}>
        <div className="sm:col-span-2">
          <label className={ui.label}>Name</label>
          <input required className={ui.input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className={ui.label}>Price (₱)</label>
          <input required type="number" min="0" className={ui.input} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
        </div>
        <div>
          <label className={ui.label}>Minutes</label>
          <input required type="number" min="30" step="30" className={ui.input} value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: e.target.value })} />
        </div>
        <button className={ui.btn}>{form.id ? "Save changes" : "Add service"}</button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>{["Name", "Price", "Duration", "Active", ""].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {services.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3">{s.name}</td>
                <td className="px-4 py-3">{peso(s.price)}</td>
                <td className="px-4 py-3">{s.duration_minutes} min</td>
                <td className="px-4 py-3">
                  <button onClick={() => toggle(s)} className={s.is_active ? "text-green-700" : "text-slate-400"}>{s.is_active ? "Yes" : "No"}</button>
                </td>
                <td className="px-4 py-3"><button onClick={() => setForm(s)} className="text-teal-700">Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
