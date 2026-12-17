// Admin staff-account list.
// It loads users and lets an authorized administrator enable or disable a saved account.
import { useEffect, useState } from "react";
import { createUser, getUsers, toggleUser } from "../../../services/api";
import { ui } from "../../../components/ui";

const emptyUser = { full_name: "", email: "", password: "", role: "staff" };

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyUser);
  const [error, setError] = useState("");
  const reload = () =>
    getUsers()
      .then(setUsers)
      .catch((requestError) => setError(requestError.message));
  useEffect(() => { reload(); }, []);

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await createUser(form);
      setForm(emptyUser);
      await reload();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const toggle = async (user) => {
    setError("");
    try {
      await toggleUser(user.id, user.status);
      await reload();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className={ui.h1}>Users</h1>
      <form onSubmit={submit} className={`${ui.card} grid gap-3 sm:grid-cols-2`}>
        <div>
          <label className={ui.label}>Full name</label>
          <input required className={ui.input} value={form.full_name} onChange={(event) => setForm({ ...form, full_name: event.target.value })} />
        </div>
        <div>
          <label className={ui.label}>Email</label>
          <input required type="email" className={ui.input} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        </div>
        <div>
          <label className={ui.label}>Temporary password</label>
          <input required minLength={8} type="password" className={ui.input} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        </div>
        <div>
          <label className={ui.label}>Role</label>
          <select className={ui.input} value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
            <option value="staff">Staff</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <button className={`${ui.btn} sm:col-span-2`}>Add user</button>
      </form>

      {error && <p className={ui.error}>{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>{["Name", "Email", "Role", "Status", ""].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">{u.full_name}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3 capitalize">{u.role}</td>
                <td className="px-4 py-3 capitalize">{u.status}</td>
                <td className="px-4 py-3">
                  <button onClick={() => toggle(u)} className="text-teal-700">
                    {u.status === "active" ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
