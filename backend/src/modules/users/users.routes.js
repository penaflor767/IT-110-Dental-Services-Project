
const express = require("express");
const router = express.Router();

const usersController = require("./users.controller");
const authenticateToken = require("../../middleware/authMiddleware");
const authorizeRoles = require("../../middleware/roleMiddleware");

// All user management routes require administrator access
router.use(authenticateToken);
router.use(authorizeRoles("admin"));

// GET /api/users
router.get("/", usersController.getAllUsers);

// GET /api/users/:id
router.get("/:id", usersController.getUserById);

// POST /api/users
router.post("/", usersController.createUser);

// PUT /api/users/:id
router.put("/:id", usersController.updateUser);

// PATCH /api/users/:id/status
router.patch("/:id/status", usersController.updateUserStatus);

module.exports = router;
