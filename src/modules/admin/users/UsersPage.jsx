// Admin staff-account list.
// It loads users and lets an authorized administrator enable or disable a saved account.
import { useEffect, useState } from "react";
import { getUsers, toggleUser } from "../../../services/api";
import { ui } from "../../../components/ui";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const reload = () => getUsers().then(setUsers);
  useEffect(() => { reload(); }, []);

  return (
    <div className="space-y-4">
      <h1 className={ui.h1}>Users</h1>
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
                  <button onClick={() => toggleUser(u.id).then(reload)} className="text-teal-700">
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
