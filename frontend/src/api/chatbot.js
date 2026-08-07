import { authFetch } from "./apiClient";

const POLL_INTERVAL_MS = 1500; // how often to check task status
const POLL_TIMEOUT_MS = 120000; // give up after 2 minutes

async function pollForReply(taskId, sessionId) {
  const deadline = Date.now() + POLL_TIMEOUT_MS;

  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));

    const res = await authFetch(`/api/chat/status/${taskId}/`);
    const data = await res.json().catch(() => ({}));

    if (!res.ok) throw new Error(data?.detail ?? "Status check failed.");

    if (data.status === "done") {
      return { session_id: sessionId, reply: data.reply };
    }

    if (data.status === "failed") {
      throw new Error(data.detail ?? "The model failed to respond.");
    }

    // "pending" or "processing" → keep polling
  }

  throw new Error("The model took too long to respond. Please try again.");
}

/**
 * Send a message to the chatbot and wait for the reply.
 * POST /api/chat/ → 202 { session_id, task_id }
 * GET  /api/chat/status/<task_id>/ (polled) → { reply }
 *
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

  // Backend returns 202 with task_id — poll until reply is ready
  const { task_id, session_id } = data;
  return pollForReply(task_id, session_id);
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
