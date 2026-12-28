import { apiRequest } from "./apiClient";

export async function recordPayment(appointmentId, { amount, payment_method }, userId) {
  const response = await apiRequest(`/payments/${appointmentId}`, {
    method: "POST",
    body: {
      amount: Number(amount),
      payment_method,
    },
  });
  return response.data;
}
