
const express = require("express");
const router = express.Router();

const appointmentsController = require("./appointments.controller");
const authenticateToken = require("../../middleware/authMiddleware");
const authorizeRoles = require("../../middleware/roleMiddleware");

// ==========================================
// PUBLIC ROUTES
// ==========================================

router.get(
  "/availability",
  appointmentsController.getAvailableSlots
);
router.get(
  "/:id/availability",
  authenticateToken,
  authorizeRoles("admin", "staff"),
  appointmentsController.getAvailableSlots
);

// Patients can submit appointment bookings
// Patients can track appointments using their booking reference and email
router.post(
  "/track/cancel",
  appointmentsController.cancelAppointment
);
router.get(
  "/track",
  appointmentsController.findAppointmentByReferenceAndEmail
);
router.post(
  "/",
  appointmentsController.createAppointment
);

// ==========================================
// STAFF AND ADMIN ROUTES
// ==========================================

// Retrieve all appointments
router.get(
  "/",
  authenticateToken,
  authorizeRoles("admin", "staff"),
  appointmentsController.getAllAppointments
);

// Retrieve one appointment
router.get(
  "/:id",
  authenticateToken,
  authorizeRoles("admin", "staff"),
  appointmentsController.getAppointmentById
);

// Update appointment details / reschedule
router.patch(
  "/:id",
  authenticateToken,
  authorizeRoles("admin", "staff"),
  appointmentsController.updateAppointment
);

// Update appointment status
router.patch(
  "/:id/status",
  authenticateToken,
  authorizeRoles("admin", "staff"),
  appointmentsController.updateAppointmentStatus
);
// Retrieve appointment status history
router.get(
  "/:id/history",
  authenticateToken,
  authorizeRoles("admin", "staff"),
  appointmentsController.getAppointmentHistory
);
router.get(
  "/:id/change-history",
  authenticateToken,
  authorizeRoles("admin", "staff"),
  appointmentsController.getAppointmentChangeHistory
);
module.exports = router;
