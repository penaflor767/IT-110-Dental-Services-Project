import { apiRequest } from "./apiClient";

export async function addFeedback(reference, email, rating, comment) {
  return apiRequest("/feedback", {
    method: "POST",
    auth: false,
    body: {
      reference,
      email,
      rating: Number(rating),
      comment,
    },
  });
}

export async function getFeedback() {
  const response = await apiRequest("/feedback");
  return response.data.map((item) => ({
    id: item.id,
    rating: item.rating,
    comment: item.comment,
    appointment: {
      id: item.appointment.id,
      patient_name: item.appointment.patient_name,
      booking_reference: item.appointment.booking_reference,
      services: item.appointment.services,
    },
  }));
}
