// Patient home page.
// It loads active dental services, presents clinic highlights, and links visitors to booking and information pages.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getServices } from "../../../services/api";
import { peso } from "../../../utils/format";
import roomPhoto from "../../../assets/images/treatment-room-2.jpg";
import waitingPhoto from "../../../assets/images/waiting-area-1.jpg";

const steps = [
  ["1", "Choose a service", "Pick the treatment you need."],
  ["2", "Pick a date & time", "See which slots are open."],
  ["3", "Get your reference", "Use it to view or cancel your booking."],
];

export default function HomePage() {
  const [services, setServices] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getServices({ activeOnly: true })
      .then((items) => setServices(items.slice(0, 3)))
      .catch((requestError) => setError(requestError.message));
  }, []);

  return (
    <div className="space-y-12">
      <section className="rounded-2xl bg-teal-600 px-6 py-14 text-center text-white">
        <h1 className="text-3xl font-bold sm:text-4xl">Book your dental visit online</h1>
        <p className="mx-auto mt-3 max-w-xl text-teal-50">No account needed. Choose a service, pick a time, and you're done.</p>
        <Link to="/book" className="mt-6 inline-block rounded-lg bg-white px-6 py-2.5 font-semibold text-teal-700 hover:bg-teal-50">
          Book an Appointment
        </Link>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold text-slate-800">How it works</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {steps.map(([n, title, text]) => (
            <div key={n} className="rounded-xl border border-slate-200 bg-white p-5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-100 font-bold text-teal-700">{n}</span>
              <h3 className="mt-3 font-semibold text-slate-800">{title}</h3>
              <p className="text-sm text-slate-500">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800">Popular services</h2>
          <Link to="/services" className="text-sm font-medium text-teal-700">View all →</Link>
        </div>
        {error && <p className="mb-3 text-sm text-red-700">{error}</p>}
        <div className="grid gap-4 sm:grid-cols-3">
          {services.map((s) => (
            <div key={s.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-semibold text-slate-800">{s.name}</h3>
              <p className="mt-1 text-sm text-slate-500">{s.duration_minutes} minutes</p>
              <p className="mt-2 font-bold text-teal-700">{peso(s.price)}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800">Visit our clinic</h2>
          <Link to="/about" className="text-sm font-medium text-teal-700">More about us →</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[[roomPhoto, "Treatment room"], [waitingPhoto, "Waiting area"]].map(([src, label]) => (
            <figure key={label} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <img src={src} alt={label} className="aspect-[4/3] w-full object-cover" />
              <figcaption className="px-3 py-2 text-sm text-slate-600">{label}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
