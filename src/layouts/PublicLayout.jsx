// Shared page shell for patient-facing screens.
// The navbar and footer stay visible while React Router renders the selected route inside Outlet.
import { Link, NavLink, Outlet } from "react-router-dom";
import { CLINIC } from "../utils/constants";
import logo from "../assets/images/logo.png";

const link = ({ isActive }) => `text-sm font-medium ${isActive ? "text-teal-700" : "text-slate-600 hover:text-teal-700"}`;

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold text-teal-700">
            <img src={logo} alt="" className="h-9 w-9" />
            {CLINIC.name}
          </Link>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <NavLink to="/about" className={link}>About</NavLink>
            <NavLink to="/services" className={link}>Services</NavLink>
            <NavLink to="/contact" className={link}>Contact</NavLink>
            <NavLink to="/track" className={link}>My Booking</NavLink>
            <Link to="/book" className="rounded-lg bg-teal-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-teal-700">Book Now</Link>
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 text-sm text-slate-600 sm:grid-cols-3">
          <div>
            <p className="font-semibold text-slate-800">{CLINIC.name}</p>
            {CLINIC.address.map((l) => <p key={l}>{l}</p>)}
          </div>
          <div>
            <p className="font-semibold text-slate-800">Contact</p>
            {CLINIC.phones.map((p) => <p key={p}>{p}</p>)}
            <p>{CLINIC.hoursText}</p>
          </div>
          <div>
            <p className="font-semibold text-slate-800">Links</p>
            <p><Link to="/about" className="hover:underline">About us</Link></p>
            <p><Link to="/contact" className="hover:underline">Contact us</Link></p>
            <p><Link to="/admin/login" className="hover:underline">Staff login</Link></p>
          </div>
        </div>
        <p className="border-t border-slate-100 py-3 text-center text-xs text-slate-400">© {new Date().getFullYear()} {CLINIC.name}</p>
      </footer>
    </div>
  );
}
