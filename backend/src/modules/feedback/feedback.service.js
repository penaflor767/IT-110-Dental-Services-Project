const prisma = require("../../config/prisma");

// ==========================================
// SUBMIT PATIENT FEEDBACK
// ==========================================

async function addFeedback(reference, email, rating, comment) {
  if (
    typeof reference !== "string" ||
    !reference.trim() ||
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    throw new Error("A booking reference and valid email are required.");
  }

  const numericRating = Number(rating);

  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    throw new Error("Rating must be an integer between 1 and 5.");
  }

  if (
    comment !== undefined &&
    comment !== null &&
    typeof comment !== "string"
  ) {
    throw new Error("Feedback comment must be a valid string.");
  }

  const appointment = await prisma.appointment.findFirst({
    where: {
      bookingReference: reference.trim().toUpperCase(),
      email: email.trim().toLowerCase(),
    },
    select: {
      id: true,
      status: true,
    },
  });

  if (!appointment) {
    throw new Error("No booking found. Check your reference number and email.");
  }

  if (appointment.status !== "completed") {
    throw new Error("Feedback can only be submitted for completed appointments.");
  }

  const existingFeedback = await prisma.feedback.findUnique({
    where: { appointmentId: appointment.id },
  });

  if (existingFeedback) {
    throw new Error("Feedback already submitted for this appointment.");
  }

  return await prisma.feedback.create({
    data: {
      appointmentId: appointment.id,
      rating: numericRating,
      comment: comment?.trim() || null,
    },
  });
}

// ==========================================
// GET ALL PATIENT FEEDBACK
// ==========================================

async function getFeedback() {
  const feedback = await prisma.feedback.findMany({
    include: {
      appointment: {
        include: {
          appointmentServices: {
            include: {
              service: true,
            },
          },
        },
      },
    },
    orderBy: {
      id: "desc",
    },
  });

  return feedback.map((item) => ({
    id: item.id,
    rating: item.rating,
    comment: item.comment,
    appointment: {
      id: item.appointment.id,
      patient_name: item.appointment.patientName,
      booking_reference: item.appointment.bookingReference,
      services: item.appointment.appointmentServices.map((serviceItem) => ({
        name: serviceItem.service.name,
      })),
    },
  }));
}

module.exports = {
  addFeedback,
  getFeedback,
};