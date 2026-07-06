import { authFetch } from "./apiClient";

export async function fetchProfile(options = {}) {
  const res = await authFetch("/api/me/", { signal: options.signal });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || `Server error: ${res.status}`);
  }
  return res.json();
}