// Reusable photo gallery with a title, description, responsive columns, and image preview dialog.
// It tracks the selected photo and closes the preview when the dialog is dismissed.
import { useEffect, useState } from "react";

// Static class names so Tailwind can find them
const colClass = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3" };

// One titled section of photos. Click a photo to view it larger.
export default function ImageGallery({ title, description, images, cols = 3 }) {
  const [openIndex, setOpenIndex] = useState(null);
  const isOpen = openIndex !== null;

  const go = (step) => setOpenIndex((i) => (i + step + images.length) % images.length);

  // Keyboard: Esc closes, arrow keys switch photos
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpenIndex(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  return (
    <section>
      <h3 className="text-lg font-bold text-slate-800">{title}</h3>
      {description && <p className="mb-3 text-sm text-slate-500">{description}</p>}

      <div className={`grid gap-4 ${colClass[cols]}`}>
        {images.map((img, i) => (
          <figure key={img.src} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <button type="button" onClick={() => setOpenIndex(i)} className="block w-full overflow-hidden">
              <img src={img.src} alt={img.alt} loading="lazy" className="aspect-[4/3] w-full object-cover transition hover:scale-105" />
            </button>
            <figcaption className="px-3 py-2 text-sm text-slate-600">{img.caption}</figcaption>
          </figure>
        ))}
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setOpenIndex(null)}>
          <div className="max-h-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <img src={images[openIndex].src} alt={images[openIndex].alt} className="max-h-[80vh] rounded-lg" />
            <div className="mt-3 flex items-center justify-between text-sm text-white">
              <button onClick={() => go(-1)} className="rounded bg-white/20 px-3 py-1 hover:bg-white/30">← Prev</button>
              <span>{images[openIndex].caption} ({openIndex + 1}/{images.length})</span>
              <button onClick={() => go(1)} className="rounded bg-white/20 px-3 py-1 hover:bg-white/30">Next →</button>
            </div>
          </div>
          <button onClick={() => setOpenIndex(null)} aria-label="Close" className="absolute right-4 top-4 text-3xl text-white">×</button>
        </div>
      )}
    </section>
  );
}
