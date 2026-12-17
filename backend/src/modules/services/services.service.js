const prisma = require("../../config/prisma");

// Get all services
async function getAllServices(includeInactive = false) {
  return await prisma.service.findMany({
    where: includeInactive ? {} : { isActive: true },
    orderBy: {
      name: "asc",
    },
  });
}

// Get one service by ID
async function getServiceById(id) {
  return await prisma.service.findFirst({
    where: {
      id,
      isActive: true,
    },
  });
}

// Create a new service
async function createService(data) {
  return await prisma.service.create({
    data: {
      name: data.name,
      price: data.price,
      durationMinutes: data.durationMinutes,
      isActive: true,
    },
  });
}

// Update a service
async function updateService(id, data) {
  return await prisma.service.update({
    where: { id },
    data,
  });
}

// Change service availability
async function updateServiceStatus(id, isActive) {
  return await prisma.service.update({
    where: { id },
    data: { isActive },
  });
}

module.exports = {
  getAllServices,
  getServiceById,
  createService,
  updateService,
  updateServiceStatus,
};