// Clinic contact and directions page.
// Phone and map links are built from one shared CLINIC configuration and a clinic-specific landmark list.
import { Link } from "react-router-dom";
import { CLINIC } from "../../../utils/constants";
import { ui } from "../../../components/ui";
import clinicMap from "../../../assets/images/clinic-map.jpg";

const telLink = (phone) => "tel:+63" + phone.replace(/\s/g, "").slice(1);

// Directions are based on the clinic's own map
const directions = [
  ["Coming from Butuan City proper", "Follow the Surigao–Butuan National Highway toward Ampayon."],
  ["Coming from Cabadbaran City", "Take the road from the north. The clinic is by the road, near Ampayon Central Elementary School."],
  ["Coming from Bayugan City", "Take the Maharlika Highway. It meets the Surigao–Butuan National Highway close to the clinic."],
];

const landmarks = ["Petron", "Caltex", "Jollibee", "Ampayon Central Elementary School", "Holy Cross Parish", "Ampayon Public Market"];

export default function ContactPage() {
  const info = [
    ["Address", CLINIC.address.map((l) => <span key={l} className="block">{l}</span>)],
    ["Phone", CLINIC.phones.map((p) => <a key={p} href={telLink(p)} className="block text-teal-700 hover:underline">{p}</a>)],
    ["Facebook", <span key="fb">{CLINIC.facebook}</span>],
    ["Clinic hours", <span key="h">{CLINIC.hoursText}</span>],
  ];

  return (
    <div className="space-y-10">
      <div>
        <h1 className={ui.h1}>Contact Us</h1>
        <p className="mt-1 text-slate-500">Call us, message us on Facebook, or drop by the clinic.</p>
      </div>

      {/* Contact details */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {info.map(([label, value]) => (
          <div key={label} className={ui.card}>
            <h2 className="text-sm font-semibold uppercase text-slate-500">{label}</h2>
            <div className="mt-1 text-sm font-medium text-slate-800">{value}</div>
          </div>
        ))}
      </section>

      {/* Map */}
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-slate-800">Find us</h2>
        <img src={clinicMap} alt={`Map showing the location of ${CLINIC.name} in Ampayon, Butuan City`} className="w-full rounded-xl border border-slate-200" />
        <div className="flex flex-wrap items-center gap-3">
          <a href={CLINIC.mapsUrl} target="_blank" rel="noreferrer" className={ui.btn}>Open in Google Maps</a>
          <span className="text-sm text-slate-500">Tip: scan the QR code on the map to locate us.</span>
        </div>
      </section>

      {/* How to get here */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <h2 className="text-xl font-bold text-slate-800">How to get here</h2>
          {directions.map(([from, text]) => (
            <div key={from} className={ui.card}>
              <h3 className="font-semibold text-slate-800">{from}</h3>
              <p className="text-sm text-slate-600">{text}</p>
            </div>
          ))}
        </div>
        <div>
          <h2 className="mb-3 text-xl font-bold text-slate-800">Nearby landmarks</h2>
          <ul className={`${ui.card} space-y-2 text-sm text-slate-700`}>
            {landmarks.map((l) => <li key={l}>{l}</li>)}
          </ul>
        </div>
      </section>

      <section className="rounded-2xl bg-teal-50 px-6 py-6 text-center">
        <p className="font-semibold text-slate-800">Prefer to book online?</p>
        <Link to="/book" className={`${ui.btn} mt-3 inline-block`}>Book an appointment</Link>
      </section>
    </div>
  );
}
