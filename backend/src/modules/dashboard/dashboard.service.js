
const prisma = require("../../config/prisma");

// Get today's date in Philippine timezone
function getPhilippineDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = {};

  for (const part of parts) {
    if (part.type !== "literal") {
      values[part.type] = part.value;
    }
  }

  return `${values.year}-${values.month}-${values.day}`;
}

// Get dashboard statistics
async function getDashboardStats() {
  const today = getPhilippineDate();

  const startOfDay = new Date(`${today}T00:00:00.000Z`);
  const endOfDay = new Date(`${today}T00:00:00.000Z`);
  endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);

  const [
    todayAppointments,
    pendingAppointments,
    paidRevenue,
    averageRating,
  ] = await Promise.all([
    prisma.appointment.count({
      where: {
        appointmentDate: {
          gte: startOfDay,
          lt: endOfDay,
        },
        status: {
          not: "cancelled",
        },
      },
    }),

    prisma.appointment.count({
      where: {
        status: "pending",
      },
    }),

    prisma.payment.aggregate({
      where: {
        paymentStatus: "paid",
      },
      _sum: {
        amount: true,
      },
    }),

    prisma.feedback.aggregate({
      _avg: {
        rating: true,
      },
    }),
  ]);

  return {
    today: todayAppointments,
    pending: pendingAppointments,
    revenue: Number(paidRevenue._sum.amount || 0),
    rating:
      averageRating._avg.rating !== null
        ? averageRating._avg.rating.toFixed(1)
        : "–",
  };
}

// Get upcoming appointments
async function getUpcomingAppointments() {
  const today = getPhilippineDate();
  const startOfDay = new Date(`${today}T00:00:00.000Z`);

  const appointments = await prisma.appointment.findMany({
    where: {
      appointmentDate: {
        gte: startOfDay,
      },
      status: {
        in: ["pending", "confirmed"],
      },
    },
    include: {
      appointmentServices: {
        include: {
          service: true,
        },
      },
    },
    orderBy: [
      { appointmentDate: "asc" },
      { startTime: "asc" },
    ],
    take: 6,
  });

  return appointments.map((appointment) => ({
    id: appointment.id,
    patient_name: appointment.patientName,
    appointment_date: appointment.appointmentDate
      .toISOString()
      .slice(0, 10),
    start_time: appointment.startTime
      .toISOString()
      .slice(11, 16),
    status: appointment.status,
    services: appointment.appointmentServices.map((item) => ({
      name: item.service.name,
    })),
  }));
}

module.exports = {
  getDashboardStats,
  getUpcomingAppointments,
};
