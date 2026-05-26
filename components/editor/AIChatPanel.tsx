"use client";

import { useState } from "react";
import type { Data } from "@measured/puck";
import { Send, Sparkles, Loader2 } from "lucide-react";

type Msg = { role: "user" | "assistant"; text: string };

export default function AIChatPanel({
  currentData,
  onApply,
}: {
  currentData: Data;
  onApply: (next: Data) => void;
}) {
  const [open, setOpen] = useState(true);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "assistant",
      text: "Hi! I can restyle, rewrite, or restructure the page. Try: '把第二屏改成深色风格' or 'Add a FAQ section about shipping'.",
    },
  ]);

  const send = async () => {
    const instruction = input.trim();
    if (!instruction || busy) return;
    setBusy(true);
    setMsgs((m) => [...m, { role: "user", text: instruction }]);
    setInput("");
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ instruction, currentData }),
      });
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({ error: "AI failed" }));
        throw new Error(error || "AI failed");
      }
      const { data } = (await res.json()) as { data: Data };
      onApply(data);
      setMsgs((m) => [...m, { role: "assistant", text: "Done — applied the change." }]);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Something went wrong";
      setMsgs((m) => [...m, { role: "assistant", text: `Error: ${message}` }]);
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="absolute right-4 bottom-4 z-10 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg hover:bg-indigo-700"
      >
        <Sparkles className="h-4 w-4" /> Ask AI
      </button>
    );
  }

  return (
    <aside className="flex w-80 shrink-0 flex-col border-l border-zinc-200 bg-white">
      <header className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
        <div className="flex items-center gap-2 font-semibold">
          <Sparkles className="h-4 w-4 text-indigo-600" />
          AI assistant
        </div>
        <button
          onClick={() => setOpen(false)}
          className="rounded px-2 py-0.5 text-xs text-zinc-500 hover:bg-zinc-100"
        >
          Hide
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-3">
        <ul className="space-y-3">
          {msgs.map((m, i) => (
            <li
              key={i}
              className={
                m.role === "user"
                  ? "ml-6 rounded-2xl bg-indigo-600 px-3 py-2 text-sm text-white"
                  : "mr-6 rounded-2xl bg-zinc-100 px-3 py-2 text-sm text-zinc-800"
              }
            >
              {m.text}
            </li>
          ))}
          {busy && (
            <li className="mr-6 inline-flex items-center gap-2 rounded-2xl bg-zinc-100 px-3 py-2 text-sm text-zinc-500">
              <Loader2 className="h-4 w-4 animate-spin" /> Thinking…
            </li>
          )}
        </ul>
      </div>

      <footer className="border-t border-zinc-200 p-3">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send();
              }
            }}
            rows={2}
            disabled={busy}
            placeholder="Tell me what to change…"
            className="flex-1 resize-none rounded-xl border border-zinc-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <button
            onClick={() => void send()}
            disabled={busy || !input.trim()}
            className="rounded-xl bg-indigo-600 p-2 text-white disabled:opacity-50 hover:bg-indigo-700"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </footer>
    </aside>
  );
}
