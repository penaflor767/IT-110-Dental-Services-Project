
const appointmentsService = require("./appointments.service");

async function getAvailableSlots(req, res) {
  try {
    const rawServiceIds = Array.isArray(req.query.serviceIds)
      ? req.query.serviceIds
      : typeof req.query.serviceIds === "string"
        ? req.query.serviceIds.split(",")
        : [];
    const serviceIds = rawServiceIds.map(Number);
    const excludedAppointmentId =
      req.params.id === undefined
        ? undefined
        : Number(req.params.id);

    if (
      excludedAppointmentId !== undefined &&
      (!Number.isInteger(excludedAppointmentId) || excludedAppointmentId <= 0)
    ) {
      return res.status(400).json({
        message: "Invalid appointment ID.",
      });
    }

    const slots = await appointmentsService.getAvailableSlots(
      req.query.date,
      serviceIds,
      excludedAppointmentId
    );

    return res.status(200).json({
      message: "Available appointment times retrieved successfully.",
      data: slots,
    });
  } catch (error) {
    const clientErrors = [
      "A valid appointment date is required.",
      "Select at least one valid, non-duplicate service.",
      "One or more selected services are unavailable.",
      "The clinic is closed on Sundays.",
    ];

    if (clientErrors.includes(error.message)) {
      return res.status(400).json({
        message: error.message,
      });
    }

    console.error("Get available appointment times error:", error);

    return res.status(500).json({
      message: "Failed to retrieve available appointment times.",
    });
  }
}

// ==========================================
// CREATE APPOINTMENT (PUBLIC)
// ==========================================

async function createAppointment(req, res) {
  try {
    const appointment = await appointmentsService.createAppointment(
      req.body || {}
    );

    return res.status(201).json({
      message: "Appointment booking submitted successfully.",
      data: {
        id: appointment.id,
        bookingReference: appointment.bookingReference,
        patientName: appointment.patientName,
        email: appointment.email,
        phone: appointment.phone,
        appointmentDate: appointment.appointmentDate,
        startTime: appointment.startTime,
        endTime: appointment.endTime,
        status: appointment.status,
        services: appointment.appointmentServices,
      },
    });
  } catch (error) {
    console.error("Create appointment error:", error);

    const clientErrors = [
      "Valid patient name, email, and phone are required.",
      "A valid appointment date and start time are required.",
      "Select at least one valid, non-duplicate service.",
      "One or more selected services are unavailable.",
      "The clinic is closed on Sundays.",
      "Appointments must start between 9:00 AM and 4:30 PM at 30-minute intervals.",
      "Appointment cannot extend beyond the clinic's closing time.",
      "Appointments cannot be booked in the past.",
      "Appointment time must be in the future.",
      "The selected appointment time is already booked.",
      "Invalid appointment time or duration.",
    ];

    if (
      clientErrors.includes(error.message) ||
      error.message.includes("already booked")
    ) {
      return res.status(400).json({
        message: error.message,
      });
    }

    if (error.code === "P2034") {
      return res.status(409).json({
        message: "The appointment could not be reserved. Please try again.",
      });
    }

    return res.status(500).json({
      message: "Failed to create appointment.",
    });
  }
}

async function getAppointmentChangeHistory(req, res) {
  try {
    const appointmentId = Number(req.params.id);

    if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
      return res.status(400).json({
        message: "Invalid appointment ID.",
      });
    }

    const history =
      await appointmentsService.getAppointmentChangeHistory(appointmentId);

    return res.status(200).json({
      message: "Appointment change history retrieved successfully.",
      data: history,
    });
  } catch (error) {
    console.error("Get appointment change history error:", error);

    if (error.message === "Appointment not found.") {
      return res.status(404).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to retrieve appointment change history.",
    });
  }
}

// ==========================================
// GET ALL APPOINTMENTS
// ==========================================

async function getAllAppointments(req, res) {
  try {
    const appointments = await appointmentsService.getAllAppointments();

    return res.status(200).json({
      message: "Appointments retrieved successfully.",
      data: appointments,
    });
  } catch (error) {
    console.error("Get appointments error:", error);

    return res.status(500).json({
      message: "Failed to retrieve appointments.",
    });
  }
}

// ==========================================
// GET APPOINTMENT BY ID
// ==========================================

async function getAppointmentById(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid appointment ID.",
      });
    }

    const appointment = await appointmentsService.getAppointmentById(id);

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found.",
      });
    }

    return res.status(200).json({
      message: "Appointment retrieved successfully.",
      data: appointment,
    });
  } catch (error) {
    console.error("Get appointment error:", error);

    return res.status(500).json({
      message: "Failed to retrieve appointment.",
    });
  }
}

async function updateAppointment(req, res) {
  try {
    const appointmentId = Number(req.params.id);

    if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
      return res.status(400).json({
        message: "Invalid appointment ID.",
      });
    }

    const appointment = await appointmentsService.updateAppointment(
      appointmentId,
      req.body,
      req.user.id
    );

    return res.status(200).json({
      message: "Appointment updated successfully.",
      data: appointment,
    });
  } catch (error) {
    console.error("Update appointment error:", error);

    if (error.message === "Appointment not found.") {
      return res.status(404).json({
        message: error.message,
      });
    }

    const clientErrors = [
      "A valid staff or administrator ID is required.",
      "Only pending or confirmed appointments can be rescheduled.",
      "A valid appointment date and start time are required.",
      "Select at least one valid, non-duplicate service.",
      "One or more selected services are unavailable.",
      "The clinic is closed on Sundays.",
      "Appointments must start between 9:00 AM and 4:30 PM at 30-minute intervals.",
      "Appointment cannot extend beyond the clinic's closing time.",
      "Appointments cannot be booked in the past.",
      "Appointment time must be in the future.",
      "Invalid appointment time or duration.",
      "The selected appointment time is already booked.",
      "A valid patient name is required.",
      "A valid email address is required.",
      "A valid phone number is required.",
    ];

    if (clientErrors.includes(error.message)) {
      return res.status(400).json({
        message: error.message,
      });
    }

    if (error.code === "P2034") {
      return res.status(409).json({
        message: "The appointment could not be updated. Please try again.",
      });
    }

    return res.status(500).json({
      message: "Failed to update appointment.",
    });
  }
}

// ==========================================
// UPDATE APPOINTMENT STATUS
// ==========================================

async function updateAppointmentStatus(req, res) {
  try {
    const appointmentId = Number(req.params.id);
    const { status, description } = req.body || {};

    if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
      return res.status(400).json({
        message: "Invalid appointment ID.",
      });
    }

    const appointment =
      await appointmentsService.updateAppointmentStatus(
        appointmentId,
        status,
        req.user.id,
        description
      );

    return res.status(200).json({
      message: "Appointment status updated successfully.",
      data: appointment,
    });
  } catch (error) {
    console.error("Update appointment status error:", error);

    if (error.message === "Appointment not found.") {
      return res.status(404).json({
        message: error.message,
      });
    }

    if (
      error.message.includes("Invalid appointment status") ||
      error.message.includes("Cannot change appointment status") ||
      error.message.includes("valid staff or administrator ID")
    ) {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to update appointment status.",
    });
  }
}

// ==========================================
// GET APPOINTMENT HISTORY
// ==========================================

async function getAppointmentHistory(req, res) {
  try {
    const appointmentId = Number(req.params.id);

    if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
      return res.status(400).json({
        message: "Invalid appointment ID.",
      });
    }

    const history =
      await appointmentsService.getAppointmentHistory(appointmentId);

    return res.status(200).json({
      message: "Appointment history retrieved successfully.",
      data: history,
    });
  } catch (error) {
    console.error("Get appointment history error:", error);

    if (error.message === "Appointment not found.") {
      return res.status(404).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to retrieve appointment history.",
    });
  }
}

async function cancelAppointment(req, res) {
  try {
    const { reference, email } = req.body || {};
    const appointment = await appointmentsService.cancelAppointment(
      reference,
      email
    );

    return res.status(200).json({
      message: "Appointment cancelled successfully.",
      data: appointment,
    });
  } catch (error) {
    if (error.code === "P2034") {
      return res.status(409).json({
        message: "The appointment changed while it was being cancelled. Please try again.",
      });
    }

    if (error.message.startsWith("No booking found.")) {
      return res.status(404).json({
        message: error.message,
      });
    }

    if (
      error.message === "A booking reference and valid email are required." ||
      error.message === "Only pending or confirmed appointments can be cancelled."
    ) {
      return res.status(400).json({
        message: error.message,
      });
    }

    console.error("Cancel appointment error:", error);

    return res.status(500).json({
      message: "Failed to cancel appointment.",
    });
  }
}

// ==========================================
// PUBLIC APPOINTMENT TRACKING
// ==========================================

async function findAppointmentByReferenceAndEmail(req, res) {
  try {
    const { reference, email } = req.query;

    const appointment =
      await appointmentsService.findAppointmentByReferenceAndEmail(
        reference,
        email
      );

    if (!appointment) {
      return res.status(404).json({
        message: "No booking found. Check your reference number and email.",
      });
    }

    return res.status(200).json({
      message: "Appointment retrieved successfully.",
      data: appointment,
    });
  } catch (error) {
    console.error("Find appointment error:", error);

    return res.status(500).json({
      message: "Failed to retrieve appointment.",
    });
  }
}

// ==========================================
// EXPORTS
// ==========================================
module.exports = {
  getAvailableSlots,
  createAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointment,
  updateAppointmentStatus,
  getAppointmentHistory,
  getAppointmentChangeHistory,
  cancelAppointment,
  findAppointmentByReferenceAndEmail,
};