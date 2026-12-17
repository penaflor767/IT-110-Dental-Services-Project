
const authService = require("./auth.service");

async function login(req, res) {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const result = await authService.login(email, password);

    return res.status(200).json({
      message: "Login successful.",
      ...result,
    });
  } catch (error) {
    if (error.message === "Invalid email or password.") {
      return res.status(401).json({
        message: error.message,
      });
    }

    console.error("Login error:", error);
    return res.status(500).json({
      message: "Failed to authenticate.",
    });
  }
}

module.exports = { login };
