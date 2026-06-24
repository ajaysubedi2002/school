import { useEffect } from "react";

export default function Toast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const isSuccess = type === "success";

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3
        rounded-lg shadow-lg text-sm font-medium transition-all
        ${isSuccess ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`}
    >
      <span>{isSuccess ? "✓" : "✕"}</span>
      {message}
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100">
        ✕
      </button>
    </div>
  );
}
