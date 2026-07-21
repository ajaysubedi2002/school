import { authFetch } from "./apiClient";

/**
 * Send a message to the chatbot.
 * @param {string} message
 * @param {string|null} sessionId  - omit to start a new session
 * @returns {{ session_id: string, reply: string }}
 */
export async function sendChatMessage(message, sessionId = null) {
  const body = { message };
  if (sessionId) body.session_id = sessionId;

  const res = await authFetch("/api/chat/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.detail ?? "The model didn't respond.");
  return data; // { session_id, reply }
}

/**
 * Fetch the sidebar list of sessions (no messages).
 * @returns {Array<{ id: string, title: string, created_at: string }>}
 */
export async function fetchSessions() {
  const res = await authFetch("/api/sessions/");
  if (!res.ok) throw new Error("Failed to load sessions.");
  return res.json();
}

/**
 * Fetch a single session with its full message history.
 * @param {string} sessionId
 * @returns {{ id: string, title: string, created_at: string, messages: Array }}
 */
export async function fetchSession(sessionId) {
  const res = await authFetch(`/api/sessions/${sessionId}/`);
  if (!res.ok) throw new Error("Failed to load session.");
  return res.json();
}
