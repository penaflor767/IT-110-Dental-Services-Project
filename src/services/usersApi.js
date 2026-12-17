import { apiRequest, setAccessToken } from "./apiClient";
import { normalizeUser } from "./normalizers";

export async function login(email, password) {
  const response = await apiRequest("/auth/login", {
    method: "POST",
    auth: false,
    body: { email: email.trim().toLowerCase(), password },
  });
  setAccessToken(response.token);
  return normalizeUser(response.user);
}

export async function getUsers() {
  const response = await apiRequest("/users");
  return response.data.map(normalizeUser);
}

export async function toggleUser(id, currentStatus) {
  const response = await apiRequest(`/users/${id}/status`, {
    method: "PATCH",
    body: { status: currentStatus === "active" ? "inactive" : "active" },
  });
  return normalizeUser(response.data);
}

export async function createUser(user) {
  const response = await apiRequest("/users", {
    method: "POST",
    body: {
      fullName: user.full_name,
      email: user.email,
      password: user.password,
      role: user.role,
    },
  });
  return normalizeUser(response.data);
}
