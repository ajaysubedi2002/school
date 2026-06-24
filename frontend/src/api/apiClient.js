export const API_BASE = import.meta.env.VITE_API_BASE;
const REFRESH_API = `${API_BASE}/api/token/refresh/`; 

export async function refreshAccessToken() {
  const refresh = localStorage.getItem("refresh");
  if (!refresh) throw new Error("No refresh token available");

  const res = await fetch(REFRESH_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });

  if (!res.ok) {
    // Refresh token is also dead; clear storage so app redirects to login
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    throw new Error("Session expired. Please log in again.");
  }

  const data = await res.json();
  localStorage.setItem("access", data.access);
  return data.access;
}