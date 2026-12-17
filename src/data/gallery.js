// Photo data for the About page.
// Each section has a heading and an array of imported clinic image paths.
// Clinic photos, grouped so the About page can show them in organized sections.
import treatment1 from "../assets/images/treatment-room-1.jpg";
import treatment2 from "../assets/images/treatment-room-2.jpg";
import reception from "../assets/images/reception-area.jpg";
import waiting1 from "../assets/images/waiting-area-1.jpg";
import waiting2 from "../assets/images/waiting-area-2.jpg";

export const gallerySections = [
  {
    id: "treatment",
    title: "Treatment Room",
    description: "Where your check-ups and procedures take place.",
    cols: 2,
    images: [
      { src: treatment1, alt: "Treatment room with dental chair and work counter", caption: "Dental chair and work counter" },
      { src: treatment2, alt: "Dental unit with overhead light and instrument tray", caption: "Dental unit with overhead light" },
    ],
  },
  {
    id: "waiting",
    title: "Reception & Waiting Area",
    description: "A calm, comfortable space to relax before your visit.",
    cols: 3,
    images: [
      { src: reception, alt: "Reception area beside the treatment room", caption: "Reception area" },
      { src: waiting1, alt: "Waiting area with marble-style wall and window", caption: "Waiting area" },
      { src: waiting2, alt: "Waiting area with display shelves and seating", caption: "Seating corner and display shelves" },
    ],
  },
];
