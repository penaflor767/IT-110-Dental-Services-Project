const express = require("express");
const router = express.Router();

const feedbackController = require("./feedback.controller");
const authenticateToken = require("../../middleware/authMiddleware");
const authorizeRoles = require("../../middleware/roleMiddleware");

// Public: Submit patient feedback
router.post("/", feedbackController.addFeedback);

// Admin/Staff: View all patient feedback
router.get(
  "/",
  authenticateToken,
  authorizeRoles("admin", "staff"),
  feedbackController.getFeedback
);

module.exports = router;