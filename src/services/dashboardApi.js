import { apiRequest } from "./apiClient";

export async function getStats() {
  const response = await apiRequest("/dashboard/stats");
  return response.data;
}

export async function getUpcomingAppointments() {
  const response = await apiRequest("/dashboard/upcoming");
  return response.data;
}
