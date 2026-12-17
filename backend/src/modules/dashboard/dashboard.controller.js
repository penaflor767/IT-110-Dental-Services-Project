const dashboardService = require("./dashboard.service");

// ==========================================
// GET DASHBOARD STATISTICS
// ==========================================

async function getDashboardStats(req, res) {
  try {
    const stats = await dashboardService.getDashboardStats();

    return res.status(200).json({
      message: "Dashboard statistics retrieved successfully.",
      data: stats,
    });
  } catch (error) {
    console.error("Get dashboard statistics error:", error);

    return res.status(500).json({
      message: "Failed to retrieve dashboard statistics.",
    });
  }
}

// ==========================================
// GET UPCOMING APPOINTMENTS
// ==========================================

async function getUpcomingAppointments(req, res) {
  try {
    const appointments =
      await dashboardService.getUpcomingAppointments();

    return res.status(200).json({
      message: "Upcoming appointments retrieved successfully.",
      data: appointments,
    });
  } catch (error) {
    console.error("Get upcoming appointments error:", error);

    return res.status(500).json({
      message: "Failed to retrieve upcoming appointments.",
    });
  }
}

module.exports = {
  getDashboardStats,
  getUpcomingAppointments,
};