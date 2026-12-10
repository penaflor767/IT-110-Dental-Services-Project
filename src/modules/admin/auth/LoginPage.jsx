// Staff/admin login page.
// It submits credentials through AuthContext and redirects an authenticated user into the admin area.
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { ui } from "../../../components/ui";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  if (user) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    try {
      await login(form.email, form.password);
      navigate("/admin");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <form onSubmit={submit} className={`${ui.card} w-full max-w-sm space-y-4`}>
        <h1 className={ui.h1}>Staff Login</h1>
        <div>
          <label className={ui.label}>Email</label>
          <input required type="email" className={ui.input} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label className={ui.label}>Password</label>
          <input required type="password" className={ui.input} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        {error && <p className={ui.error}>{error}</p>}
        <button className={`${ui.btn} w-full`}>Log in</button>
        <p className="text-xs text-slate-400">Demo: admin@jumawandental.com / admin123<br />or staff@jumawandental.com / staff123</p>
        <Link to="/" className="block text-center text-sm text-teal-700">← Back to website</Link>
      </form>
    </div>
  );
}
