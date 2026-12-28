// Shared formatting functions for Philippine peso, dates, and time values.
// These functions give all pages the same readable output.
export const peso = (n) => "₱" + Number(n).toLocaleString("en-PH", { minimumFractionDigits: 2 });

export const toMinutes = (t) => {
  const [h, m] = t.split(":");
  return Number(h) * 60 + Number(m);
};

export const toTime = (mins) =>
  `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

export const prettyTime = (t) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

export const prettyDate = (d) =>
  new Date(d + "T00:00").toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric", year: "numeric" });

export const todayStr = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
export const nowStr = () => new Date().toISOString();
