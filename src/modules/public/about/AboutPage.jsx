// About page describing the clinic, its values, and its facilities.
// ImageGallery receives grouped photo data and renders it as responsive sections.
import { Link } from "react-router-dom";
import ImageGallery from "../../../components/ImageGallery";
import { gallerySections } from "../../../data/gallery";
import { CLINIC } from "../../../utils/constants";
import { ui } from "../../../components/ui";
import logo from "../../../assets/images/logo.png";

const values = [
  ["Comfort first", "We aim to make every visit relaxed, from the waiting area to the dental chair."],
  ["Skilled professionals", "A team of trained dental professionals ready to meet your dental needs."],
  ["Easy to find", "Right along the Surigao–Butuan National Highway in Ampayon, Butuan City."],
];

export default function AboutPage() {
  return (
    <div className="space-y-12">
      {/* Intro */}
      <section className="flex flex-col items-center gap-6 rounded-2xl bg-white p-6 shadow-sm sm:flex-row sm:p-8">
        <img src={logo} alt={`${CLINIC.name} logo`} className="h-36 w-36 shrink-0" />
        <div>
          <h1 className={ui.h1}>About {CLINIC.name}</h1>
          <p className="mt-3 text-slate-600">
            {CLINIC.name} is located in Ampayon, Butuan City. We provide quality dental care and dental education,
            with a clinic that is dedicated to your oral health and comfort.
          </p>
          <p className="mt-2 text-slate-600">
            Our team of skilled professionals offers a range of services to meet your dental needs, and now you can
            reserve your visit online in just a few steps.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="grid gap-4 sm:grid-cols-3">
        {values.map(([title, text]) => (
          <div key={title} className={ui.card}>
            <h2 className="font-semibold text-slate-800">{title}</h2>
            <p className="text-sm text-slate-500">{text}</p>
          </div>
        ))}
      </section>

      {/* Photos */}
      <section className="space-y-8">
        <h2 className="text-xl font-bold text-slate-800">Take a look inside</h2>
        {gallerySections.map((g) => (
          <ImageGallery key={g.id} title={g.title} description={g.description} images={g.images} cols={g.cols} />
        ))}
      </section>

      {/* Call to action */}
      <section className="rounded-2xl bg-teal-600 px-6 py-8 text-center text-white">
        <h2 className="text-xl font-bold">Ready for your visit?</h2>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link to="/book" className="rounded-lg bg-white px-5 py-2 font-semibold text-teal-700 hover:bg-teal-50">Book an appointment</Link>
          <Link to="/contact" className="rounded-lg border border-white px-5 py-2 font-semibold hover:bg-teal-700">Contact us</Link>
        </div>
      </section>
    </div>
  );
}
