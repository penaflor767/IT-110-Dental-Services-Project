// Public service catalog.
// It fetches active services and shows price and duration so patients can choose what to book.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getServices } from "../../../services/api";
import { peso } from "../../../utils/format";
import { ui } from "../../../components/ui";

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    getServices({ activeOnly: true })
      .then(setServices)
      .catch((requestError) => setError(requestError.message));
  }, []);

  return (
    <div>
      <h1 className={ui.h1}>Our Services</h1>
      {error && <p className={ui.error}>{error}</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {services.map((s) => (
          <div key={s.id} className={`${ui.card} flex items-center justify-between`}>
            <div>
              <h2 className="font-semibold text-slate-800">{s.name}</h2>
              <p className="text-sm text-slate-500">{s.duration_minutes} minutes</p>
              <p className="mt-1 font-bold text-teal-700">{peso(s.price)}</p>
            </div>
            <Link to={`/book?service=${s.id}`} className={ui.btn}>Book</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
