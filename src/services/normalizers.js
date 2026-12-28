export function normalizeService(service) {
  return {
    id: service.id,
    name: service.name,
    price: Number(service.price),
    duration_minutes: Number(service.durationMinutes ?? service.duration_minutes),
    is_active: service.isActive ?? service.is_active,
  };
}

function normalizeTime(value) {
  const match = String(value || "").match(/(?:T|^)(\d{2}:\d{2})/);
  return match ? match[1] : "";
}

function normalizeDate(value) {
  return String(value || "").slice(0, 10);
}

export function normalizePayment(payment) {
  return {
    id: payment.id,
    appointment_id: payment.appointmentId ?? payment.appointment_id,
    amount: Number(payment.amount),
    payment_method: payment.paymentMethod ?? payment.payment_method,
    payment_status: payment.paymentStatus ?? payment.payment_status,
    paid_at: payment.paidAt ?? payment.paid_at,
    recorded_by: payment.recordedBy ?? payment.recorded_by,
  };
}

function normalizeFeedback(feedback) {
  if (!feedback) return null;
  return {
    id: feedback.id,
    appointment_id: feedback.appointmentId ?? feedback.appointment_id,
    rating: Number(feedback.rating),
    comment: feedback.comment,
  };
}

export function normalizeAppointment(appointment) {
  const appointmentServices =
    appointment.appointmentServices || appointment.services || [];
  const services = appointmentServices
    .map((item) => item.service || item)
    .filter((service) => service && service.id !== undefined)
    .map(normalizeService);
  const serviceIds = appointmentServices
    .map((item) => item.serviceId ?? item.service?.id ?? item.id)
    .filter((id) => id !== undefined);
  const bookedPrices = appointmentServices
    .map((item) => item.servicePriceAtBooking)
    .filter((price) => price !== undefined)
    .map(Number);
  const logs = (appointment.logs || []).map((log) => ({
    id: log.id,
    appointment_id: log.appointmentId ?? log.appointment_id,
    changed_by: log.changedBy ?? log.changed_by,
    old_status: log.oldStatus ?? log.old_status,
    new_status: log.newStatus ?? log.new_status,
    description: log.description,
    created_at: log.createdAt ?? log.created_at,
    user: log.user
      ? {
          ...log.user,
          full_name: log.user.fullName ?? log.user.full_name,
        }
      : null,
  }));

  return {
    id: appointment.id,
    booking_reference: appointment.bookingReference ?? appointment.booking_reference,
    patient_name: appointment.patientName ?? appointment.patient_name,
    email: appointment.email,
    phone: appointment.phone,
    service_id: serviceIds[0] ?? appointment.service_id,
    service_ids: serviceIds.length ? serviceIds : appointment.service_ids || [],
    appointment_date: normalizeDate(
      appointment.appointmentDate ?? appointment.appointment_date
    ),
    start_time: normalizeTime(appointment.startTime ?? appointment.start_time),
    end_time: normalizeTime(appointment.endTime ?? appointment.end_time),
    status: appointment.status,
    service_price_at_booking:
      bookedPrices.length > 0
        ? bookedPrices.reduce((total, price) => total + price, 0)
        : Number(appointment.service_price_at_booking || 0),
    services,
    payments: (appointment.payments || []).map(normalizePayment),
    feedback: normalizeFeedback(appointment.feedback),
    logs,
  };
}

export function normalizeUser(user) {
  return {
    id: user.id,
    full_name: user.fullName ?? user.full_name,
    email: user.email,
    role: user.role,
    status: user.status,
  };
}
