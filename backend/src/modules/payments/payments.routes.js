
const express = require("express");
const router = express.Router();

const paymentsController = require("./payments.controller");
const authenticateToken = require("../../middleware/authMiddleware");
const authorizeRoles = require("../../middleware/roleMiddleware");

// Record payment (Admin and Staff only)
router.post(
  "/:appointmentId",
  authenticateToken,
  authorizeRoles("admin", "staff"),
  paymentsController.recordPayment
);

module.exports = router;
