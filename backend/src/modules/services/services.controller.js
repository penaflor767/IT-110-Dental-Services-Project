const servicesService = require("./services.service");

// GET all services
async function getAllServices(req, res) {
  try {
    const services = await servicesService.getAllServices();

    return res.status(200).json({
      message: "Services retrieved successfully.",
      data: services,
    });
  } catch (error) {
    console.error("Get services error:", error);

    return res.status(500).json({
      message: "Failed to retrieve services.",
    });
  }
}

async function getManageableServices(req, res) {
  try {
    const services = await servicesService.getAllServices(true);

    return res.status(200).json({
      message: "Services retrieved successfully.",
      data: services,
    });
  } catch (error) {
    console.error("Get manageable services error:", error);

    return res.status(500).json({
      message: "Failed to retrieve services.",
    });
  }
}

// GET service by ID
async function getServiceById(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid service ID.",
      });
    }

    const service = await servicesService.getServiceById(id);

    if (!service) {
      return res.status(404).json({
        message: "Service not found.",
      });
    }

    return res.status(200).json({
      message: "Service retrieved successfully.",
      data: service,
    });
  } catch (error) {
    console.error("Get service error:", error);

    return res.status(500).json({
      message: "Failed to retrieve service.",
    });
  }
}

// CREATE service
async function createService(req, res) {
  try {
    const { name, price, durationMinutes } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      price === undefined ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0 ||
      !Number.isInteger(Number(durationMinutes)) ||
      Number(durationMinutes) <= 0
    ) {
      return res.status(400).json({
        message: "Valid name, price, and durationMinutes are required.",
      });
    }

    const service = await servicesService.createService({
      name: name.trim(),
      price: Number(price),
      durationMinutes: Number(durationMinutes),
    });

    return res.status(201).json({
      message: "Service created successfully.",
      data: service,
    });
  } catch (error) {
    console.error("Create service error:", error);

    return res.status(500).json({
      message: "Failed to create service.",
    });
  }
}

// UPDATE service
async function updateService(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid service ID.",
      });
    }

    const { name, price, durationMinutes } = req.body;
    const data = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Service name must be a non-empty string.",
        });
      }
      data.name = name.trim();
    }

    if (price !== undefined) {
      if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
        return res.status(400).json({
          message: "Price must be greater than zero.",
        });
      }
      data.price = Number(price);
    }

    if (durationMinutes !== undefined) {
      if (
        !Number.isInteger(Number(durationMinutes)) ||
        Number(durationMinutes) <= 0
      ) {
        return res.status(400).json({
          message: "Duration must be a positive whole number.",
        });
      }
      data.durationMinutes = Number(durationMinutes);
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        message: "At least one field must be provided for update.",
      });
    }

    const service = await servicesService.updateService(id, data);

    return res.status(200).json({
      message: "Service updated successfully.",
      data: service,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Service not found.",
      });
    }

    console.error("Update service error:", error);

    return res.status(500).json({
      message: "Failed to update service.",
    });
  }
}

// UPDATE service status
async function updateServiceStatus(req, res) {
  try {
    const id = Number(req.params.id);
    const { isActive } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid service ID.",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false.",
      });
    }

    const service = await servicesService.updateServiceStatus(id, isActive);

    return res.status(200).json({
      message: "Service status updated successfully.",
      data: service,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Service not found.",
      });
    }

    console.error("Update service status error:", error);

    return res.status(500).json({
      message: "Failed to update service status.",
    });
  }
}

module.exports = {
  getAllServices,
  getManageableServices,
  getServiceById,
  createService,
  updateService,
  updateServiceStatus,
};