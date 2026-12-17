
const paymentsService = require("./payments.service");

// ==========================================
// RECORD APPOINTMENT PAYMENT
// ==========================================

async function recordPayment(req, res) {
  try {
    const appointmentId = Number(req.params.appointmentId);
    const { amount, payment_method } = req.body;

    const payment = await paymentsService.recordPayment(
      appointmentId,
      { amount, payment_method },
      req.user.id
    );

    return res.status(201).json({
      message: "Payment recorded successfully.",
      data: payment,
    });
  } catch (error) {
    console.error("Record payment error:", error);

    if (error.message === "Appointment not found.") {
      return res.status(404).json({
        message: error.message,
      });
    }

    return res.status(400).json({
      message: error.message || "Failed to record payment.",
    });
  }
}

module.exports = {
  recordPayment,
};
