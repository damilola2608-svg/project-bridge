"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { sendMentorMessage } from "@/lib/actions/mentor";
import type { Message } from "@/lib/types";

const STARTERS = [
  "I'm not sure what career suits me — where do I start?",
  "How do I get my first internship with no experience?",
  "What skills should I learn for a tech career?",
];

type ChatMsg = Pick<Message, "role" | "content"> & { id?: string; pending?: boolean };

export default function MentorChat({
  initialConversationId,
  initialMessages,
}: {
  initialConversationId: string | null;
  initialMessages: Message[];
}) {
  const [conversationId, setConversationId] = useState<string | null>(initialConversationId);
  const [messages, setMessages] = useState<ChatMsg[]>(initialMessages);
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pending]);

  function send(text: string) {
    const content = text.trim();
    if (!content || pending) return;
    setError(null);
    setInput("");
    setMessages((m) => [...m, { role: "user", content }]);

    startTransition(async () => {
      const res = await sendMentorMessage(conversationId ?? undefined, content);
      if (res.ok) {
        setConversationId(res.conversationId);
        setMessages((m) => [...m, { role: "assistant", content: res.assistant.content, id: res.assistant.id }]);
      } else {
        setError(res.error);
      }
    });
  }

  const empty = messages.length === 0;

  return (
    <div className="flex h-full flex-col">
      <div className="mb-2 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-ink">Your AI Mentor</h1>
          <p className="text-xs text-ink-faint">Remembers your goals and progress across sessions.</p>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto rounded-2xl bg-white p-4 ring-1 ring-slate-200/70">
        {empty && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="text-3xl">💬</div>
            <p className="mt-2 max-w-xs text-sm text-ink-soft">
              Ask me anything about your career. Here are a few ideas:
            </p>
            <div className="mt-4 w-full space-y-2">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="w-full rounded-xl bg-slate-50 px-3 py-2.5 text-left text-sm text-ink-soft ring-1 ring-slate-200 hover:bg-slate-100"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={m.id ?? i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm ${
                m.role === "user"
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-ink"
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}

        {pending && (
          <div className="flex justify-start">
            <div className="rounded-2xl bg-slate-100 px-3.5 py-2.5 text-sm text-ink-faint">
              Thinking…
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {error && (
        <p role="alert" className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="mt-3 flex items-end gap-2"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          rows={1}
          placeholder="Ask your mentor…"
          className="input max-h-32 flex-1 resize-none"
        />
        <button type="submit" className="btn-primary" disabled={pending || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}
