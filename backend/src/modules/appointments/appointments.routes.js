
const express = require("express");
const router = express.Router();

const appointmentsController = require("./appointments.controller");
const authenticateToken = require("../../middleware/authMiddleware");
const authorizeRoles = require("../../middleware/roleMiddleware");

// ==========================================
// PUBLIC ROUTES
// ==========================================

// Patients can submit appointment bookings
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

// Update appointment status
router.patch(
  "/:id",
  authenticateToken,
  authorizeRoles("admin", "staff"),
  appointmentsController.updateAppointment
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
