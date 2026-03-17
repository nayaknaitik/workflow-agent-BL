"use client";

import { useMemo, useState, useRef, useEffect } from "react";
import Link from "next/link";

type Message = {
  role: "user" | "bot";
  text: string;
  category?: string;
};

type AnalyzeResponse = {
  category: string;
  confidence: number;
  reply: string;
};

const DEFAULT_REPLY = "We are currently unable to process your request. Please try again or contact our support team for assistance.";

export function QueryForm() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const canSubmit = useMemo(() => query.trim().length > 0 && !loading, [query, loading]);

  function scrollToBottom() {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const q = query.trim();
    if (!q) {
      setError("Please enter a message.");
      return;
    }

    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setQuery("");
    setLoading(true);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(text || `Request failed (${res.status})`);
      }

      const data = (await res.json()) as AnalyzeResponse;
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: data.reply || DEFAULT_REPLY,
          category: data.category,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: DEFAULT_REPLY,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800">Beastlife Support Assistant</h2>
        <Link
          className="text-sm text-slate-600 hover:text-slate-800"
          href="/dashboard"
        >
          View dashboard
        </Link>
      </div>

      <p className="text-sm text-slate-600">
        Get help with your orders, payments, and products
      </p>

      <div className="flex min-h-[400px] flex-col rounded-lg border border-slate-200 bg-slate-50">
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.length === 0 && (
            <div className="flex h-full items-center justify-center text-slate-400">
              <p>Send a message to start the conversation</p>
            </div>
          )}
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-4 py-2 ${
                  msg.role === "user"
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-800 shadow-sm"
                }`}
              >
                {msg.role === "bot" && msg.category && (
                  <div className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">
                    [{msg.category}]
                  </div>
                )}
                <p className="text-sm">{msg.text}</p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-lg bg-white px-4 py-2 shadow-sm">
                <p className="text-sm text-slate-500">Assistant is typing...</p>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form className="border-t border-slate-200 bg-white p-4" onSubmit={onSubmit}>
          <div className="flex gap-2">
            <input
              type="text"
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm outline-none placeholder:text-slate-400 focus:border-slate-300 focus:ring-4 focus:ring-slate-100"
              placeholder="Type your message..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={loading}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  onSubmit(e);
                }
              }}
            />
            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "..." : "Send"}
            </button>
          </div>
          {error && (
            <div className="mt-2 text-xs text-rose-600">{error}</div>
          )}
        </form>
      </div>
    </div>
  );
}
