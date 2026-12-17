require("dotenv").config();

const bcrypt = require("bcryptjs");
const prisma = require("../src/config/prisma");

const services = [
  {
    name: "Dental Check-up & Consultation",
    price: 500,
    durationMinutes: 30,
  },
  {
    name: "Teeth Cleaning (Oral Prophylaxis)",
    price: 1000,
    durationMinutes: 60,
  },
  { name: "Tooth Extraction", price: 1500, durationMinutes: 60 },
  { name: "Dental Filling", price: 1200, durationMinutes: 60 },
  { name: "Teeth Whitening", price: 5000, durationMinutes: 90 },
];

async function seed() {
  const fullName = process.env.BOOTSTRAP_ADMIN_NAME;
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;

  if (!fullName || !email || !password || password.length < 12) {
    throw new Error(
      "Set BOOTSTRAP_ADMIN_NAME, BOOTSTRAP_ADMIN_EMAIL, and a BOOTSTRAP_ADMIN_PASSWORD of at least 12 characters."
    );
  }

  const existingAdmin = await prisma.user.findUnique({ where: { email } });
  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        fullName,
        email,
        password: await bcrypt.hash(password, 10),
        role: "admin",
        status: "active",
      },
    });
  }

  for (const service of services) {
    const existingService = await prisma.service.findFirst({
      where: { name: service.name },
    });
    if (!existingService) {
      await prisma.service.create({ data: service });
    }
  }
}

seed()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
