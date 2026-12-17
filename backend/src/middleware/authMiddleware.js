
const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma");

async function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  const [scheme, token] = authHeader?.split(" ") || [];

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({
      message: "Access denied. Authentication token required.",
    });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired authentication token.",
    });
  }

  if (!decoded || typeof decoded !== "object" || !Number.isInteger(decoded.id)) {
    return res.status(401).json({
      message: "Invalid or expired authentication token.",
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
      },
    });

    if (!user || user.status !== "active") {
      return res.status(401).json({
        message: "This account is no longer active.",
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    console.error("Authentication account lookup failed:", error);
    return res.status(503).json({
      message: "Authentication is temporarily unavailable.",
    });
  }
}

module.exports = authenticateToken;
