
const prisma = require("../../config/prisma");
const { Prisma } = require("@prisma/client");

const PAYMENT_METHODS = ["cash", "gcash", "card"];

// ==========================================
// RECORD APPOINTMENT PAYMENT
// ==========================================

async function recordPayment(appointmentId, paymentData, recordedBy) {
  if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
    throw new Error("Invalid appointment ID.");
  }

  if (!Number.isInteger(recordedBy) || recordedBy <= 0) {
    throw new Error("Invalid staff or administrator ID.");
  }

  const { amount, payment_method } = paymentData || {};

  const numericAmount = Number(amount);

  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new Error("Payment amount must be greater than zero.");
  }

  if (!PAYMENT_METHODS.includes(payment_method)) {
    throw new Error("Invalid payment method.");
  }

  return await prisma.$transaction(async (tx) => {
    const appointment = await tx.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        appointmentServices: true,
        payments: true,
      },
    });

    if (!appointment) {
      throw new Error("Appointment not found.");
    }

    if (!["confirmed", "completed"].includes(appointment.status)) {
      throw new Error(
        "Payment can only be recorded for confirmed or completed appointments."
      );
    }

    const alreadyPaid = appointment.payments.some(
      (payment) => payment.paymentStatus === "paid"
    );

    if (alreadyPaid) {
      throw new Error("This appointment has already been paid.");
    }

    const expectedAmount = appointment.appointmentServices.reduce(
      (total, item) => total.plus(item.servicePriceAtBooking),
      new Prisma.Decimal(0)
    );

    const submittedAmount = new Prisma.Decimal(numericAmount.toFixed(2));

    if (!submittedAmount.equals(expectedAmount)) {
      throw new Error(
        `Payment amount must match the appointment total of ${expectedAmount.toFixed(2)}.`
      );
    }

    return await tx.payment.create({
      data: {
        appointmentId,
        amount: expectedAmount,
        paymentMethod: payment_method,
        paymentStatus: "paid",
        paidAt: new Date(),
        recordedBy,
      },
    });
  });
}

module.exports = {
  recordPayment,
};
