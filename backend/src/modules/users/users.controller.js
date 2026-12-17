
const usersService = require("./users.service");
const ALLOWED_ROLES = ["admin", "staff"];

// Get all users
async function getAllUsers(req, res) {
  try {
    const users = await usersService.getAllUsers();

    return res.status(200).json({
      message: "Users retrieved successfully.",
      data: users,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to retrieve users.",
    });
  }
}

// Get one user by ID
async function getUserById(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    const user = await usersService.getUserById(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    return res.status(200).json({
      message: "User retrieved successfully.",
      data: user,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to retrieve user.",
    });
  }
}

// Create a new user
async function createUser(req, res) {
  try {
    const { fullName, email, password, role } = req.body;

    if (
      typeof fullName !== "string" ||
      !fullName.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      password.length < 8 ||
      !ALLOWED_ROLES.includes(role)
    ) {
      return res.status(400).json({
        message:
          "Valid fullName, email, password (at least 8 characters), and an admin or staff role are required.",
      });
    }

    const user = await usersService.createUser({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: role.trim(),
    });

    return res.status(201).json({
      message: "User created successfully.",
      data: user,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Email is already registered.",
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Failed to create user.",
    });
  }
}

// Update user information
async function updateUser(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    const { fullName, email, role } = req.body;
    const data = {};

    if (fullName !== undefined) {
      if (typeof fullName !== "string" || !fullName.trim()) {
        return res.status(400).json({
          message: "Full name cannot be empty.",
        });
      }

      data.fullName = fullName.trim();
    }

    if (email !== undefined) {
      if (
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ) {
        return res.status(400).json({
          message: "A valid email address is required.",
        });
      }

      data.email = email.trim().toLowerCase();
    }

    if (role !== undefined) {
      if (!ALLOWED_ROLES.includes(role)) {
        return res.status(400).json({
          message: "Role must be admin or staff.",
        });
      }

      data.role = role;
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        message: "At least one valid field must be provided.",
      });
    }

    const user = await usersService.updateUser(id, data);

    return res.status(200).json({
      message: "User updated successfully.",
      data: user,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Email is already registered.",
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Failed to update user.",
    });
  }
}

// Change user status
async function updateUserStatus(req, res) {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        message: "Status must be either active or inactive.",
      });
    }

    const user = await usersService.updateUserStatus(id, status);

    return res.status(200).json({
      message: "User status updated successfully.",
      data: user,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Failed to update user status.",
    });
  }
}

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserStatus,
};
