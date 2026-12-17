const feedbackService = require("./feedback.service");

// ==========================================
// SUBMIT PATIENT FEEDBACK
// ==========================================

async function addFeedback(req, res) {
  try {
    const { reference, email, rating, comment } = req.body || {};

    const feedback = await feedbackService.addFeedback(
      reference,
      email,
      rating,
      comment
    );

    return res.status(201).json({
      message: "Feedback submitted successfully.",
      data: feedback,
    });
  } catch (error) {
    console.error("Add feedback error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Feedback already submitted for this appointment.",
      });
    }

    if (error.message.startsWith("No booking found.")) {
      return res.status(404).json({
        message: error.message,
      });
    }

    const clientErrors = [
      "A booking reference and valid email are required.",
      "Rating must be an integer between 1 and 5.",
      "Feedback comment must be a valid string.",
      "Feedback can only be submitted for completed appointments.",
      "Feedback already submitted for this appointment.",
    ];

    if (clientErrors.includes(error.message)) {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to submit feedback.",
    });
  }
}

// ==========================================
// GET ALL PATIENT FEEDBACK
// ==========================================

async function getFeedback(req, res) {
  try {
    const feedback = await feedbackService.getFeedback();

    return res.status(200).json({
      message: "Feedback retrieved successfully.",
      data: feedback,
    });
  } catch (error) {
    console.error("Get feedback error:", error);

    return res.status(500).json({
      message: "Failed to retrieve feedback.",
    });
  }
}

module.exports = {
  addFeedback,
  getFeedback,
};