import React, { useState, useEffect, useRef, useCallback } from "react";
import { Send, Plus, Loader2, AlertCircle, Terminal, Circle } from "lucide-react";
import { sendChatMessage, fetchSessions, fetchSession } from "../api/chatbot";

const tokens = {
  bg: "#111417",
  panel: "#171B1F",
  panelRaised: "#1D2226",
  border: "#272E34",
  borderSoft: "#20262B",
  text: "#E7E8E6",
  textDim: "#8A9199",
  textFaint: "#565D63",
  sage: "#7FA98C",
  sageDim: "#4E6B5C",
  brass: "#C99A4B",
  brassDim: "#7A6238",
  danger: "#C4685A",
};

const mono = { fontFamily: "'IBM Plex Mono', 'JetBrains Mono', ui-monospace, monospace" };
const sans = { fontFamily: "'Inter', system-ui, sans-serif" };

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function clockTime(iso) {
  const d = iso ? new Date(iso) : new Date();
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function ChatbotPage() {
  const [sessions, setSessions] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [error, setError] = useState(null);
  const [sidebarLoading, setSidebarLoading] = useState(true);

  const scrollRef = useRef(null);
  const timerRef = useRef(null);
  const textareaRef = useRef(null);

  const loadSessions = useCallback(async () => {
    try {
      const data = await fetchSessions();
      setSessions(data);
    } catch {
      setSessions([]);
    } finally {
      setSidebarLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  useEffect(() => {
    if (sending) {
      const start = Date.now();
      timerRef.current = setInterval(() => setElapsedMs(Date.now() - start), 100);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [sending]);

  async function openSession(id) {
    setError(null);
    setActiveId(id);
    try {
      const data = await fetchSession(id);
      setMessages(data.messages || []);
    } catch {
      setError("Couldn't load that conversation.");
      setMessages([]);
    }
  }

  function startNewChat() {
    setActiveId(null);
    setMessages([]);
    setError(null);
    textareaRef.current?.focus();
  }

  async function sendMessage() {
    const text = input.trim();
    if (!text || sending) return;

    setError(null);
    setInput("");
    setMessages((prev) => [
      ...prev,
      { role: "user", content: text, created_at: new Date().toISOString() },
    ]);
    setSending(true);
    setElapsedMs(0);

    try {
      const data = await sendChatMessage(text, activeId ?? null);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply, created_at: new Date().toISOString() },
      ]);

      if (!activeId) {
        setActiveId(data.session_id);
        loadSessions();
      }
    } catch (err) {
      setError(err.message || "Something went wrong reaching the model.");
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div className="flex h-screen w-full" style={{ background: tokens.bg, ...sans }}>
      {/* ---------------- Sidebar ---------------- */}
      <aside
        className="hidden md:flex flex-col w-64 shrink-0 border-r"
        style={{ borderColor: tokens.border, background: tokens.panel }}
      >
        <div className="px-4 py-4 border-b" style={{ borderColor: tokens.borderSoft }}>
          <button
            onClick={startNewChat}
            className="w-full flex items-center justify-center gap-2 rounded px-3 py-2 text-sm transition-colors"
            style={{
              ...mono,
              background: tokens.panelRaised,
              color: tokens.text,
              border: `1px solid ${tokens.border}`,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = tokens.sageDim)}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = tokens.border)}
          >
            <Plus size={14} />
            new session
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 py-3">
          <div
            className="px-2 pb-2 text-xs tracking-wide uppercase"
            style={{ ...mono, color: tokens.textFaint }}
          >
            history
          </div>
          {sidebarLoading ? (
            <div className="px-2 py-2 text-xs" style={{ ...mono, color: tokens.textFaint }}>
              loading…
            </div>
          ) : sessions.length === 0 ? (
            <div className="px-2 py-2 text-xs" style={{ ...mono, color: tokens.textFaint }}>
              no sessions yet
            </div>
          ) : (
            sessions.map((s) => (
              <button
                key={s.id}
                onClick={() => openSession(s.id)}
                className="w-full text-left px-2 py-2 rounded mb-1 transition-colors"
                style={{
                  background: activeId === s.id ? tokens.panelRaised : "transparent",
                }}
              >
                <div
                  className="text-sm truncate"
                  style={{ color: activeId === s.id ? tokens.text : tokens.textDim }}
                >
                  {s.title || "untitled"}
                </div>
                <div className="text-xs mt-0.5" style={{ ...mono, color: tokens.textFaint }}>
                  {timeAgo(s.created_at)}
                </div>
              </button>
            ))
          )}
        </div>
      </aside>

      {/* ---------------- Main panel ---------------- */}
      <main className="flex flex-col flex-1 min-w-0">
        {/* Header */}
        <header
          className="flex items-center justify-between px-6 py-4 border-b shrink-0"
          style={{ borderColor: tokens.border }}
        >
          <div className="flex items-center gap-2">
            <Terminal size={16} color={tokens.sage} />
            <span style={{ ...mono, color: tokens.text, fontSize: 14 }}>local-chat</span>
          </div>
          <div className="flex items-center gap-2" style={{ ...mono, fontSize: 12, color: tokens.textFaint }}>
            <Circle size={7} fill={tokens.sage} color={tokens.sage} />
            ollama · localhost:11434
          </div>
        </header>

        {/* Message log */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-6">
          {messages.length === 0 && !sending ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <Terminal size={28} color={tokens.textFaint} />
              <p className="mt-3 text-sm" style={{ color: tokens.textDim }}>
                Say something to start the conversation.
              </p>
              <p className="mt-1 text-xs" style={{ ...mono, color: tokens.textFaint }}>
                runs entirely on your local model
              </p>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-5">
              {messages.map((m, i) => (
                <MessageRow key={i} message={m} />
              ))}
              {sending && (
                <div className="flex items-start gap-3 pl-3 border-l-2" style={{ borderColor: tokens.sageDim }}>
                  <Loader2 size={14} className="animate-spin mt-1" color={tokens.sage} />
                  <div style={{ ...mono, fontSize: 12, color: tokens.textFaint }}>
                    thinking · {(elapsedMs / 1000).toFixed(1)}s
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Error banner */}
        {error && (
          <div
            className="mx-6 mb-3 flex items-center gap-2 px-3 py-2 rounded text-sm"
            style={{ background: "#2A1D1B", color: tokens.danger, ...mono, fontSize: 12 }}
          >
            <AlertCircle size={14} />
            {error}
          </div>
        )}

        {/* Composer */}
        <div className="border-t px-6 py-4 shrink-0" style={{ borderColor: tokens.border }}>
          <div
            className="max-w-3xl mx-auto flex items-end gap-3 rounded-lg px-3 py-2"
            style={{ background: tokens.panel, border: `1px solid ${tokens.border}` }}
          >
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder="Message the model… (Enter to send, Shift+Enter for a new line)"
              className="flex-1 resize-none bg-transparent outline-none text-sm py-2 max-h-40"
              style={{ color: tokens.text }}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || sending}
              className="shrink-0 rounded p-2 transition-colors"
              style={{
                background: input.trim() && !sending ? tokens.sageDim : "transparent",
                color: input.trim() && !sending ? tokens.text : tokens.textFaint,
              }}
            >
              <Send size={16} />
            </button>
          </div>
          <div
            className="max-w-3xl mx-auto mt-2 text-xs"
            style={{ ...mono, color: tokens.textFaint }}
          >
            {clockTime()} · session {activeId ? activeId.slice(0, 8) : "not yet started"}
          </div>
        </div>
      </main>
    </div>
  );
}

function MessageRow({ message }) {
  const isUser = message.role === "user";
  const color = isUser ? tokens.brass : tokens.sage;
  const label = isUser ? "you" : "model";

  return (
    <div className="flex items-start gap-3 pl-3 border-l-2" style={{ borderColor: isUser ? tokens.brassDim : tokens.sageDim }}>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-xs tracking-wide uppercase" style={{ ...mono, color }}>
            {label}
          </span>
          <span className="text-xs" style={{ ...mono, color: tokens.textFaint }}>
            {clockTime(message.created_at)}
          </span>
        </div>
        <div
          className="text-sm leading-relaxed whitespace-pre-wrap"
          style={{ color: tokens.text }}
        >
          {message.content}
        </div>
      </div>
    </div>
  );
}