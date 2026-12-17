
require("dotenv").config();

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET must be set before starting the backend.");
}

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const prisma = require("./config/prisma");

const authRoutes = require("./modules/auth/auth.routes");
const servicesRoutes = require("./modules/services/services.routes");
const usersRoutes = require("./modules/users/users.routes");
const appointmentsRoutes = require("./modules/appointments/appointments.routes");
const dashboardRoutes = require("./modules/dashboard/dashboard.routes");
const feedbackRoutes = require("./modules/feedback/feedback.routes");
const paymentsRoutes = require("./modules/payments/payments.routes");

const app = express();
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use(morgan("dev"));

app.use("/api/auth", authRoutes);
app.use("/api/services", servicesRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/appointments", appointmentsRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/payments", paymentsRoutes);


app.get("/", (req, res) => {
  res.status(200).json({
    message: "Dental Services API is running!",
  });
});

app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      status: "OK",
      message: "Dental Services API and database are connected!",
      database: "Connected",
    });
  } catch (error) {
    res.status(500).json({
      status: "ERROR",
      message: "Database connection failed.",
    });
  }
});


const PORT = process.env.PORT || 5000;

const server = app.listen(PORT);

server.on("listening", () => {
  console.log(`Dental Services API running on port ${PORT}`);
  console.log("Server address:", server.address());
  console.log("Server listening:", server.listening);
});

server.on("error", (error) => {
  console.error("SERVER ERROR:", error);
});

async function shutdown() {
  console.log("\nShutting down server...");

  server.close(async () => {
    await prisma.$disconnect();
    console.log("Database connection closed.");
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
