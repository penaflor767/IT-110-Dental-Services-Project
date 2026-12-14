
const authService = require("./auth.service");

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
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
    const statusCode =
      error.message === "Your account is inactive. Contact the administrator."
        ? 403
        : 401;

    return res.status(statusCode).json({
      message: error.message,
    });
  }
}

module.exports = { login };
