// Central clinic settings and appointment rules.
// Updating these values changes labels, contact details, statuses, and allowed transitions consistently.
// Clinic information – edit here and every page updates.
export const CLINIC = {
  name: "Jumawan Dental Clinic",
  address: ["Surigao–Butuan National Highway", "P2 Ampayon, Butuan City, Agusan del Norte"],
  phones: ["0915 566 9012", "0918 318 1949"],
  facebook: "Jumawan Dental Clinic",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Jumawan+Dental+Clinic+Ampayon+Butuan+City",
  // Booking hours – NOT from the clinic flyer, please confirm with the clinic
  hoursText: "Monday – Saturday, 9:00 AM – 5:00 PM",
  open: "09:00",
  close: "17:00",
  stepMinutes: 30, // gap between slot start times
};

export const STATUS = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
  NO_SHOW: "no_show",
};

// Which statuses an appointment can move to next
export const NEXT_STATUS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["completed", "no_show", "cancelled"],
  completed: [],
  cancelled: [],
  no_show: [],
};

export const PAYMENT_METHODS = ["cash", "gcash", "card"];
