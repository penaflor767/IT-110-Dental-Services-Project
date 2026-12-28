const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

export function setAccessToken(token) {
  if (token) {
    localStorage.setItem("dental_token", token);
  } else {
    localStorage.removeItem("dental_token");
  }
}

export async function apiRequest(path, { method = "GET", body, auth = true } = {}) {
  const headers = { Accept: "application/json" };
  const token = auth ? localStorage.getItem("dental_token") : null;

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error("Unable to reach the API. Check that the backend is running.");
  }

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    if (response.status === 401 && auth) {
      setAccessToken(null);
      localStorage.removeItem("dental_user");
      window.dispatchEvent(new Event("dental:unauthorized"));
    }
    throw new Error(payload?.message || `Request failed (${response.status}).`);
  }

  return payload;
}
