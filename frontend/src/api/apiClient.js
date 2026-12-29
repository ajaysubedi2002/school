export const API_BASE = (
  import.meta.env.VITE_API_BASE || "https://api.ajayupadhaya.com.np"
).replace(/\/+$/, "");

async function safeJson(res) {
  try { return await res.json(); } catch { return null; }
}

let refreshPromise = null;

export async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise; // reuse in-flight refresh

  refreshPromise = (async () => {
    const refresh = localStorage.getItem("refresh");
    if (!refresh) throw new Error("No refresh token available");

    const res = await fetch(`${API_BASE}/api/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });

    if (!res.ok) {
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");
      throw new Error("Session expired. Please log in again.");
    }

    const data = await safeJson(res);
    localStorage.setItem("access", data.access);
    return data.access;
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null; 
  }
}

export async function authFetch(path, opts = {}, _retried = false) {
  const token = localStorage.getItem("access");
  const headers = { ...(opts.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...opts, headers });

  if (res.status === 401 && !_retried) {
    try {
      await refreshAccessToken();
      return authFetch(path, opts, true); // retry once with new token
    } catch {
      // refresh failed — fall through and let caller handle the 401/redirect
    }
  }
  return res;
}

export async function loginApi({ email, password }) {
  const res = await fetch(`${API_BASE}/api/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await safeJson(res);
  if (!res.ok) throw new Error(data?.detail ?? "Login failed");
  return data;
}

export async function registerStudentApi(formData) {
  const payload = {
    username: formData.get("email").split("@")[0],
    email: formData.get("email"),
    password: formData.get("password"),
    first_name: formData.get("firstName"),
    last_name: formData.get("lastName"),
    phone_number: formData.get("phone"),
    roll_number: `ROLL-${Date.now()}`,
    semester: Number(formData.get("semester")),
  };

  const res = await fetch(`${API_BASE}/api/register/student/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await safeJson(res);
  if (!res.ok) throw new Error(data ? JSON.stringify(data) : "Registration failed");
  return data;
}

export async function logoutApi({ access, refresh }) {
  try {
    await fetch(`${API_BASE}/api/logout/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${access}`,
      },
      body: JSON.stringify({ refresh }),
    });
  } catch (err) {
    console.warn("Logout request failed, clearing session locally anyway:", err);
  } finally {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
  }
}