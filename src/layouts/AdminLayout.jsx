// Shared page shell for authenticated staff/admin screens.
// It renders the sidebar navigation and swaps page content through React Router Outlet.
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/images/logo.png";

const link = ({ isActive }) =>
  `block rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "bg-teal-600 text-white" : "text-slate-700 hover:bg-slate-100"}`;

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="w-56 shrink-0 border-r border-slate-200 bg-white p-4">
        <img src={logo} alt="" className="mb-2 h-12 w-12" />
        <p className="mb-1 text-lg font-bold text-teal-700">Admin</p>
        <p className="mb-5 text-xs text-slate-500">{user.full_name} ({user.role})</p>
        <nav className="space-y-1">
          <NavLink to="/admin" end className={link}>Dashboard</NavLink>
          <NavLink to="/admin/appointments" className={link}>Appointments</NavLink>
          <NavLink to="/admin/feedback" className={link}>Feedback</NavLink>
          {user.role === "admin" && <NavLink to="/admin/services" className={link}>Services</NavLink>}
          {user.role === "admin" && <NavLink to="/admin/users" className={link}>Users</NavLink>}
        </nav>
        <button onClick={() => { logout(); navigate("/"); }} className="mt-6 text-sm text-slate-500 underline">Log out</button>
      </aside>
      <main className="flex-1 overflow-x-auto p-6"><Outlet /></main>
    </div>
  );
}
