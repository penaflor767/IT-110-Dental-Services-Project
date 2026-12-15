const feedbackService = require("./feedback.service");

// ==========================================
// SUBMIT PATIENT FEEDBACK
// ==========================================

async function addFeedback(req, res) {
  try {
    const { appointmentId, rating, comment } = req.body;

    const feedback = await feedbackService.addFeedback(
      Number(appointmentId),
      rating,
      comment
    );

    return res.status(201).json({
      message: "Feedback submitted successfully.",
      data: feedback,
    });
  } catch (error) {
    console.error("Add feedback error:", error);

    return res.status(400).json({
      message: error.message || "Failed to submit feedback.",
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