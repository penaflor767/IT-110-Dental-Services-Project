
const express = require("express");
const router = express.Router();

const dashboardController = require("./dashboard.controller");
const authenticateToken = require("../../middleware/authMiddleware");
const authorizeRoles = require("../../middleware/roleMiddleware");

// ==========================================
// ADMIN AND STAFF DASHBOARD ROUTES
// ==========================================

// Retrieve dashboard statistics
router.get(
  "/stats",
  authenticateToken,
  authorizeRoles("admin", "staff"),
  dashboardController.getDashboardStats
);

// Retrieve upcoming appointments
router.get(
  "/upcoming",
  authenticateToken,
  authorizeRoles("admin", "staff"),
  dashboardController.getUpcomingAppointments
);

module.exports = router;
