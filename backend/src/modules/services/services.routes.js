const express = require("express");
const router = express.Router();

const servicesController = require("./services.controller");
const authenticateToken = require("../../middleware/authMiddleware");
const authorizeRoles = require("../../middleware/roleMiddleware");

// Public: View all services
router.get("/", servicesController.getAllServices);

// Admin: View all services, including inactive services
router.get(
  "/manage",
  authenticateToken,
  authorizeRoles("admin"),
  servicesController.getManageableServices
);

// Public: View one service
router.get("/:id", servicesController.getServiceById);

// Admin only: Create a service
router.post(
  "/",
  authenticateToken,
  authorizeRoles("admin"),
  servicesController.createService
);

// Admin only: Update a service
router.put(
  "/:id",
  authenticateToken,
  authorizeRoles("admin"),
  servicesController.updateService
);

// Admin only: Activate or deactivate a service
router.patch(
  "/:id/status",
  authenticateToken,
  authorizeRoles("admin"),
  servicesController.updateServiceStatus
);

module.exports = router;