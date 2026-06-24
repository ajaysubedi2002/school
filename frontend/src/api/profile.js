// profile.js
import { API_BASE, refreshAccessToken } from "./apiClient";

const PROFILE_API = `${API_BASE}/api/me`;

export async function fetchProfile(options = {}) {
  let token = localStorage.getItem("access");
  
  if (!token) {
    throw new Error("No access token found. User is unauthenticated.");
  }

  const fetchOptions = {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
      ...options.headers, // Allows overriding headers if needed
    },
    signal: options.signal, // Supports AbortController for cancelation
  };

  try {
    let res = await fetch(PROFILE_API, fetchOptions);

    // If token is expired (401), try to refresh it ONCE
    if (res.status === 401 && !options._retry) {
      try {
        // Called seamlessly from the imported client function
        const newToken = await refreshAccessToken();
        
        // Update header and retry the request
        fetchOptions.headers["Authorization"] = `Bearer ${newToken}`;
        options._retry = true; // Prevents infinite loops if backend is broken
        
        res = await fetch(PROFILE_API, fetchOptions);
      } catch (refreshError) {
        throw new Error(`Authentication failed: ${refreshError.message}`);
      }
    }

    // Handle other server errors (e.g., 400, 404, 500)
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.detail || `Server error: ${res.status}`);
    }

    return await res.json();
  } catch (error) {
    console.error("fetchProfile failed:", error.message);
    throw error;
  }
}