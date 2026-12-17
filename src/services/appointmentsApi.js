import { apiRequest } from "./apiClient";
import { normalizeAppointment } from "./normalizers";

export async function getSlots(date, serviceIds, excludeAppointmentId = null) {
  const params = new URLSearchParams({ date });
  serviceIds.forEach((id) => params.append("serviceIds", String(id)));

  const path =
    excludeAppointmentId === null
      ? "/appointments/availability"
      : `/appointments/${excludeAppointmentId}/availability`;
  const response = await apiRequest(`${path}?${params}`);
  return response.data;
}

export async function createAppointment(form) {
  const serviceIds = (form.service_ids || [form.service_id]).map(Number);
  const slots = await getSlots(form.appointment_date, serviceIds);
  const slot = slots.find((candidate) => candidate.available);

  if (!slot) {
    throw new Error("No unoccupied time fits all selected services on this date.");
  }

  const response = await apiRequest("/appointments", {
    method: "POST",
    auth: false,
    body: {
      patientName: form.patient_name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      appointmentDate: form.appointment_date,
      startTime: slot.start,
      serviceIds,
    },
  });

  return normalizeAppointment(response.data);
}

export async function findAppointment(reference, email) {
  const params = new URLSearchParams({ reference, email });
  try {
    const response = await apiRequest(`/appointments/track?${params}`, {
      auth: false,
    });
    return normalizeAppointment(response.data);
  } catch (error) {
    if (error.message.startsWith("No booking found.")) return null;
    throw error;
  }
}

export async function cancelAppointment(reference, email) {
  await apiRequest("/appointments/track/cancel", {
    method: "POST",
    auth: false,
    body: { reference, email },
  });
}

export async function getAppointments() {
  const response = await apiRequest("/appointments");
  return response.data.map(normalizeAppointment);
}

export async function getAppointment(id) {
  const response = await apiRequest(`/appointments/${id}`);
  return normalizeAppointment(response.data);
}

export async function changeStatus(id, newStatus, _userId, description = "") {
  const response = await apiRequest(`/appointments/${id}/status`, {
    method: "PATCH",
    body: { status: newStatus, description },
  });
  return normalizeAppointment(response.data);
}

export async function rescheduleAppointment(id, date, startTime) {
  const response = await apiRequest(`/appointments/${id}`, {
    method: "PATCH",
    body: {
      appointmentDate: date,
      startTime,
    },
  });
  return normalizeAppointment(response.data);
}
