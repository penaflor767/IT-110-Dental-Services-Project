
const prisma = require("../../config/prisma");
const crypto = require("crypto");

// ==========================================
// BOOKING REFERENCE
// ==========================================

function generateBookingReference() {
  return `DNT-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
}

// ==========================================
// DATE AND TIME HELPERS
// ==========================================

function parseAppointmentDate(dateString) {
  if (
    typeof dateString !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateString)
  ) {
    return null;
  }

  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

function timeToMinutes(timeString) {
  if (
    typeof timeString !== "string" ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(timeString)
  ) {
    return null;
  }

  const [hours, minutes] = timeString.split(":").map(Number);
  return hours * 60 + minutes;
}

function minutesToTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return new Date(
    Date.UTC(1970, 0, 1, hours, remainingMinutes, 0)
  );
}

// ==========================================
// PHILIPPINE DATE AND TIME
// ==========================================

function getPhilippineDateTime() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const values = {};

  for (const part of parts) {
    if (part.type !== "literal") {
      values[part.type] = part.value;
    }
  }

  return {
    date: `${values.year}-${values.month}-${values.day}`,
    minutes: Number(values.hour) * 60 + Number(values.minute),
  };
}

// ==========================================
// CLINIC SCHEDULE VALIDATION
// ==========================================

function validateClinicSchedule(
  appointmentDate,
  startMinutes,
  endMinutes
) {
  const day = appointmentDate.getUTCDay();

  if (day === 0) {
    throw new Error("The clinic is closed on Sundays.");
  }

  const openingTime = 9 * 60;
  const closingTime = 17 * 60;
  const interval = 30;

  if (
    !Number.isInteger(startMinutes) ||
    !Number.isInteger(endMinutes) ||
    endMinutes <= startMinutes
  ) {
    throw new Error("Invalid appointment time or duration.");
  }

  if (
    startMinutes < openingTime ||
    startMinutes >= closingTime ||
    startMinutes % interval !== 0
  ) {
    throw new Error(
      "Appointments must start between 9:00 AM and 4:30 PM at 30-minute intervals."
    );
  }

  if (endMinutes > closingTime) {
    throw new Error(
      "Appointment cannot extend beyond the clinic's closing time."
    );
  }

  const current = getPhilippineDateTime();
  const currentDate = parseAppointmentDate(current.date);

  if (appointmentDate.getTime() < currentDate.getTime()) {
    throw new Error("Appointments cannot be booked in the past.");
  }

  if (
    appointmentDate.getTime() === currentDate.getTime() &&
    startMinutes <= current.minutes
  ) {
    throw new Error("Appointment time must be in the future.");
  }
}

// ==========================================
// APPOINTMENT CONFLICT CHECKING
// ==========================================

async function hasAppointmentConflict(
  appointmentDate,
  startTime,
  endTime,
  db = prisma,
  excludedAppointmentId
) {
  const conflictingAppointment = await db.appointment.findFirst({
    where: {
      ...(excludedAppointmentId === undefined
        ? {}
        : { id: { not: excludedAppointmentId } }),
      appointmentDate,
      status: {
        in: ["pending", "confirmed"],
      },
      startTime: {
        lt: endTime,
      },
      endTime: {
        gt: startTime,
      },
    },
  });

  return Boolean(conflictingAppointment);
}

async function getAvailableSlots(dateString, serviceIds, excludedAppointmentId) {
  const appointmentDate = parseAppointmentDate(dateString);

  if (!appointmentDate) {
    throw new Error("A valid appointment date is required.");
  }

  if (
    !Array.isArray(serviceIds) ||
    serviceIds.length === 0 ||
    !serviceIds.every((id) => Number.isInteger(id) && id > 0) ||
    new Set(serviceIds).size !== serviceIds.length
  ) {
    throw new Error("Select at least one valid, non-duplicate service.");
  }

  const services = await prisma.service.findMany({
    where: {
      id: { in: serviceIds },
      isActive: true,
    },
  });

  if (services.length !== serviceIds.length) {
    throw new Error("One or more selected services are unavailable.");
  }

  if (appointmentDate.getUTCDay() === 0) {
    throw new Error("The clinic is closed on Sundays.");
  }

  const duration = services.reduce(
    (total, service) => total + service.durationMinutes,
    0
  );
  const closingTime = 17 * 60;
  const current = getPhilippineDateTime();
  const currentDate = parseAppointmentDate(current.date);
  const isPastDate = appointmentDate < currentDate;
  const slots = [];
  const bookedAppointments = isPastDate
    ? []
    : await prisma.appointment.findMany({
        where: {
          ...(excludedAppointmentId === undefined
            ? {}
            : { id: { not: excludedAppointmentId } }),
          appointmentDate,
          status: {
            in: ["pending", "confirmed"],
          },
        },
        select: {
          startTime: true,
          endTime: true,
        },
      });

  for (let startMinutes = 9 * 60; startMinutes < closingTime; startMinutes += 30) {
    const endMinutes = startMinutes + duration;

    if (endMinutes > closingTime) {
      continue;
    }

    const startTime = minutesToTime(startMinutes);
    const endTime = minutesToTime(endMinutes);
    const isInPast =
      isPastDate ||
      (appointmentDate.getTime() === currentDate.getTime() &&
        startMinutes <= current.minutes);
    const hasConflict = bookedAppointments.some(
      (appointment) =>
        startTime < appointment.endTime && endTime > appointment.startTime
    );

    slots.push({
      start: `${String(Math.floor(startMinutes / 60)).padStart(2, "0")}:${String(
        startMinutes % 60
      ).padStart(2, "0")}`,
      end: `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(
        endMinutes % 60
      ).padStart(2, "0")}`,
      available: !isInPast && !hasConflict,
    });
  }

  return slots;
}

// ==========================================
// GET ALL APPOINTMENTS
// ==========================================

async function getAllAppointments() {
  return await prisma.appointment.findMany({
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
  });
}

// ==========================================
// GET APPOINTMENT BY ID
// ==========================================

async function getAppointmentById(id) {
  return await prisma.appointment.findUnique({
    where: { id },
    include: {
      appointmentServices: {
        include: {
          service: true,
        },
      },
      logs: {
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
            },
          },
        },
        orderBy: { id: "desc" },
      },
      payments: {
        orderBy: { id: "desc" },
      },
      feedback: true,
    },
  });
}

// ==========================================
// PUBLIC APPOINTMENT TRACKING
// ==========================================

async function findAppointmentByReferenceAndEmail(reference, email) {
  if (
    typeof reference !== "string" ||
    !reference.trim() ||
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return null;
  }

  return await prisma.appointment.findFirst({
    where: {
      bookingReference: reference.trim().toUpperCase(),
      email: email.trim().toLowerCase(),
    },
    include: {
      appointmentServices: {
        include: {
          service: true,
        },
      },
      payments: true,
      feedback: true,
    },
  });
}

async function cancelAppointment(reference, email) {
  if (
    typeof reference !== "string" ||
    !reference.trim() ||
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    throw new Error("A booking reference and valid email are required.");
  }

  return await prisma.$transaction(async (tx) => {
    const appointment = await tx.appointment.findFirst({
      where: {
        bookingReference: reference.trim().toUpperCase(),
        email: email.trim().toLowerCase(),
      },
      select: {
        id: true,
        status: true,
      },
    });

    if (!appointment) {
      throw new Error("No booking found. Check your reference number and email.");
    }

    if (!["pending", "confirmed"].includes(appointment.status)) {
      throw new Error("Only pending or confirmed appointments can be cancelled.");
    }

    const updated = await tx.appointment.update({
      where: { id: appointment.id },
      data: { status: "cancelled" },
    });

    await tx.appointmentLog.create({
      data: {
        appointmentId: appointment.id,
        changedBy: null,
        oldStatus: appointment.status,
        newStatus: "cancelled",
        description: "Cancelled by patient.",
      },
    });

    return updated;
  }, { isolationLevel: "Serializable" });
}

// ==========================================
// CREATE APPOINTMENT
// ==========================================

async function createAppointment(data) {
  const {
    patientName,
    email,
    phone,
    appointmentDate,
    startTime,
    serviceIds,
  } = data;

  if (
    typeof patientName !== "string" ||
    !patientName.trim() ||
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof phone !== "string" ||
    !phone.trim()
  ) {
    throw new Error("Valid patient name, email, and phone are required.");
  }

  const parsedDate = parseAppointmentDate(appointmentDate);
  const startMinutes = timeToMinutes(startTime);

  if (!parsedDate || startMinutes === null) {
    throw new Error("A valid appointment date and start time are required.");
  }

  if (
    !Array.isArray(serviceIds) ||
    serviceIds.length === 0 ||
    !serviceIds.every(
      (id) => Number.isInteger(id) && id > 0
    ) ||
    new Set(serviceIds).size !== serviceIds.length
  ) {
    throw new Error("Select at least one valid, non-duplicate service.");
  }

  const services = await prisma.service.findMany({
    where: {
      id: { in: serviceIds },
      isActive: true,
    },
  });

  if (services.length !== serviceIds.length) {
    throw new Error("One or more selected services are unavailable.");
  }

  const totalDuration = services.reduce(
    (total, service) => total + service.durationMinutes,
    0
  );

  const endMinutes = startMinutes + totalDuration;

  validateClinicSchedule(parsedDate, startMinutes, endMinutes);

  const startTimeValue = minutesToTime(startMinutes);
  const endTimeValue = minutesToTime(endMinutes);

  return await prisma.$transaction(
    async (tx) => {
      const hasConflict = await hasAppointmentConflict(
        parsedDate,
        startTimeValue,
        endTimeValue,
        tx
      );

      if (hasConflict) {
        throw new Error("The selected appointment time is already booked.");
      }

      // Recheck that services remain active inside the transaction.
      const activeServices = await tx.service.findMany({
        where: {
          id: { in: serviceIds },
          isActive: true,
        },
      });

      if (activeServices.length !== serviceIds.length) {
        throw new Error("One or more selected services are unavailable.");
      }

      return await tx.appointment.create({
        data: {
          bookingReference: generateBookingReference(),
          patientName: patientName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          appointmentDate: parsedDate,
          startTime: startTimeValue,
          endTime: endTimeValue,
          status: "pending",

          appointmentServices: {
            create: activeServices.map((service) => ({
              serviceId: service.id,
              servicePriceAtBooking: service.price,
              durationMinutesAtBooking: service.durationMinutes,
            })),
          },

          logs: {
            create: {
              oldStatus: null,
              newStatus: "pending",
              description: "Patient submitted an appointment booking.",
            },
          },
        },
        include: {
          appointmentServices: {
            include: { service: true },
          },
        },
      });
    },
    {
      isolationLevel: "Serializable",
    }
  );
}

async function updateAppointment(appointmentId, data, changedBy) {
  if (!Number.isInteger(changedBy) || changedBy <= 0) {
    throw new Error("A valid staff or administrator ID is required.");
  }

  return await prisma.$transaction(
    async (tx) => {
      const existing = await tx.appointment.findUnique({
        where: { id: appointmentId },
        include: {
          appointmentServices: true,
        },
      });

      if (!existing) {
        throw new Error("Appointment not found.");
      }

      if (!["pending", "confirmed"].includes(existing.status)) {
        throw new Error(
          "Only pending or confirmed appointments can be rescheduled."
        );
      }

      const dateString =
        data.appointmentDate ??
        existing.appointmentDate.toISOString().slice(0, 10);

      const timeString =
        data.startTime ??
        `${String(existing.startTime.getUTCHours()).padStart(2, "0")}:${String(
          existing.startTime.getUTCMinutes()
        ).padStart(2, "0")}`;

      const parsedDate = parseAppointmentDate(dateString);
      const startMinutes = timeToMinutes(timeString);

      if (!parsedDate || startMinutes === null) {
        throw new Error(
          "A valid appointment date and start time are required."
        );
      }

      const serviceIds =
        data.serviceIds ??
        existing.appointmentServices.map((item) => item.serviceId);

      if (
        !Array.isArray(serviceIds) ||
        serviceIds.length === 0 ||
        !serviceIds.every(
          (id) => Number.isInteger(id) && id > 0
        ) ||
        new Set(serviceIds).size !== serviceIds.length
      ) {
        throw new Error("Select at least one valid, non-duplicate service.");
      }

      const activeServices = await tx.service.findMany({
        where: {
          id: { in: serviceIds },
          isActive: true,
        },
      });

      if (activeServices.length !== serviceIds.length) {
        throw new Error("One or more selected services are unavailable.");
      }

      const totalDuration = activeServices.reduce(
        (total, service) => total + service.durationMinutes,
        0
      );

      const endMinutes = startMinutes + totalDuration;

      validateClinicSchedule(parsedDate, startMinutes, endMinutes);

      const startTimeValue = minutesToTime(startMinutes);
      const endTimeValue = minutesToTime(endMinutes);

      const hasConflict = await hasAppointmentConflict(
        parsedDate,
        startTimeValue,
        endTimeValue,
        tx,
        appointmentId
      );

      if (hasConflict) {
        throw new Error("The selected appointment time is already booked.");
      }

      const previousServiceIds =
        existing.appointmentServices.map((item) => item.serviceId);

      const newServiceIds = activeServices.map((service) => service.id);

      const updateData = {
        appointmentDate: parsedDate,
        startTime: startTimeValue,
        endTime: endTimeValue,
        appointmentServices: {
          deleteMany: {},
          create: activeServices.map((service) => ({
            serviceId: service.id,
            servicePriceAtBooking: service.price,
            durationMinutesAtBooking: service.durationMinutes,
          })),
        },
      };

      if (data.patientName !== undefined) {
        if (
          typeof data.patientName !== "string" ||
          !data.patientName.trim()
        ) {
          throw new Error("A valid patient name is required.");
        }

        updateData.patientName = data.patientName.trim();
      }

      if (data.email !== undefined) {
        if (
          typeof data.email !== "string" ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
        ) {
          throw new Error("A valid email address is required.");
        }

        updateData.email = data.email.trim().toLowerCase();
      }

      if (data.phone !== undefined) {
        if (typeof data.phone !== "string" || !data.phone.trim()) {
          throw new Error("A valid phone number is required.");
        }

        updateData.phone = data.phone.trim();
      }

      // Update appointment details
      const updatedAppointment = await tx.appointment.update({
        where: { id: appointmentId },
        data: updateData,
        include: {
          appointmentServices: {
            include: {
              service: true,
            },
          },
          logs: {
            orderBy: { id: "desc" },
          },
        },
      });

      // Record appointment changes for accountability
      await tx.appointmentChangeLog.create({
        data: {
          appointmentId,
          changedBy,

          previousAppointmentDate: existing.appointmentDate,
          newAppointmentDate: parsedDate,

          previousStartTime: existing.startTime,
          newStartTime: startTimeValue,

          previousEndTime: existing.endTime,
          newEndTime: endTimeValue,

          previousServiceIds,
          newServiceIds,
        },
      });

      await tx.appointmentLog.create({
        data: {
          appointmentId,
          changedBy,
          oldStatus: existing.status,
          newStatus: existing.status,
          description: `Rescheduled from ${existing.appointmentDate
            .toISOString()
            .slice(0, 10)} ${String(existing.startTime.getUTCHours()).padStart(
            2,
            "0"
          )}:${String(existing.startTime.getUTCMinutes()).padStart(
            2,
            "0"
          )} to ${dateString} ${timeString}.`,
        },
      });

      return updatedAppointment;
    },
    {
      isolationLevel: "Serializable",
    }
  );
}

async function getAppointmentChangeHistory(appointmentId) {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    select: { id: true },
  });

  if (!appointment) {
    throw new Error("Appointment not found.");
  }

  return await prisma.appointmentChangeLog.findMany({
    where: { appointmentId },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

async function updateAppointmentStatus(
  appointmentId,
  status,
  changedBy,
  description
) {
  const validStatuses = ["confirmed", "cancelled", "completed", "no_show"];

  if (!validStatuses.includes(status)) {
    throw new Error("Invalid appointment status.");
  }

  if (!Number.isInteger(changedBy) || changedBy <= 0) {
    throw new Error("A valid user is required to update appointment status.");
  }

  return await prisma.$transaction(async (tx) => {
    const appointment = await tx.appointment.findUnique({
      where: { id: appointmentId },
    });

    if (!appointment) {
      throw new Error("Appointment not found.");
    }

    const allowedTransitions = {
      pending: ["confirmed", "cancelled"],
      confirmed: ["completed", "no_show", "cancelled"],
      completed: [],
      cancelled: [],
    };

    if (!allowedTransitions[appointment.status]?.includes(status)) {
      throw new Error(
        `Cannot change appointment status from ${appointment.status} to ${status}.`
      );
    }

    const updatedAppointment = await tx.appointment.update({
      where: { id: appointmentId },
      data: { status },
    });

    await tx.appointmentLog.create({
      data: {
        appointmentId,
        changedBy,
        oldStatus: appointment.status,
        newStatus: status,
        description:
          typeof description === "string" && description.trim()
            ? description.trim()
            : `Appointment status changed from ${appointment.status} to ${status}.`,
      },
    });

    return updatedAppointment;
  });
}

// ==========================================
// GET APPOINTMENT HISTORY
// ==========================================

async function getAppointmentHistory(appointmentId) {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    select: { id: true },
  });

  if (!appointment) {
    throw new Error("Appointment not found.");
  }

  return await prisma.appointmentLog.findMany({
    where: { appointmentId },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
        },
      },
    },
    orderBy: { id: "desc" },
  });
}

// ==========================================
// EXPORTS
// ==========================================


module.exports = {
  getAllAppointments,
  getAppointmentById,
  getAvailableSlots,
  createAppointment,
  cancelAppointment,
  updateAppointment,
  updateAppointmentStatus,
  getAppointmentHistory,
  getAppointmentChangeHistory,
  findAppointmentByReferenceAndEmail,
};
