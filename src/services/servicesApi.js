import { apiRequest } from "./apiClient";
import { normalizeService } from "./normalizers";

export async function getServices({ activeOnly = false } = {}) {
  const path = activeOnly ? "/services" : "/services/manage";
  const response = await apiRequest(path);
  return response.data.map(normalizeService);
}

export async function saveService(service) {
  const data = {
    name: service.name,
    price: Number(service.price),
    durationMinutes: Number(service.duration_minutes),
  };
  const response = service.id
    ? await apiRequest(`/services/${service.id}`, {
        method: "PUT",
        body: data,
      })
    : await apiRequest("/services", {
        method: "POST",
        body: data,
      });

  let savedService = response.data;
  if (
    service.id &&
    typeof service.is_active === "boolean" &&
    savedService.isActive !== service.is_active
  ) {
    const statusResponse = await apiRequest(`/services/${service.id}/status`, {
      method: "PATCH",
      body: { isActive: service.is_active },
    });
    savedService = statusResponse.data;
  }

  return normalizeService(savedService);
}
