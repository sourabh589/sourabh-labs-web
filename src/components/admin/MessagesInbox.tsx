"use client";

import { useState } from "react";
import { MailOpen, Send, Trash2 } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";

interface Msg {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  isRead: boolean;
  isReplied: boolean;
  createdAt: string;
}

export function MessagesInbox({ initialMessages }: { initialMessages: Msg[] }) {
  const [messages, setMessages] = useState(initialMessages);
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  async function markRead(id: string) {
    const res = await fetch(`/api/messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead: true }),
    });
    if (res.ok) setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, isRead: true } : m)));
  }

  async function sendReply(id: string) {
    const res = await fetch(`/api/messages/${id}/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ replyText }),
    });
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, isRead: true, isReplied: true } : m))
      );
      setReplyingId(null);
      setReplyText("");
    }
  }

  async function removeMsg(id: string) {
    const res = await fetch(`/api/messages/${id}`, { method: "DELETE" });
    if (res.ok) setMessages((prev) => prev.filter((m) => m.id !== id));
  }

  return (
    <div className="space-y-4">
      {messages.length === 0 ? (
        <GlassCard className="p-8 text-center text-sm text-forest/80">Inbox is empty.</GlassCard>
      ) : (
        messages.map((m) => (
          <GlassCard key={m.id} className="p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-forest">{m.subject}</h3>
                <p className="text-xs text-forest/75">
                  {m.name} &lt;{m.email}&gt; · {new Date(m.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!m.isRead && (
                  <GlassButton size="sm" variant="glass" onClick={() => markRead(m.id)}>
                    <MailOpen className="h-3.5 w-3.5" /> Mark Read
                  </GlassButton>
                )}
                <GlassButton size="sm" variant="primary" onClick={() => setReplyingId(m.id)}>
                  <Send className="h-3.5 w-3.5" /> {m.isReplied ? "Reply Again" : "Reply"}
                </GlassButton>
                <button
                  type="button"
                  onClick={() => removeMsg(m.id)}
                  aria-label="Delete message"
                  className="rounded-xl p-2 text-burnt-700 hover:bg-burnt/15"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="whitespace-pre-line text-sm text-forest/90">{m.body}</p>
            {replyingId === m.id && (
              <div className="space-y-2 pt-2 border-t border-forest/15">
                <textarea
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write your email reply..."
                  className="glass-input"
                />
                <div className="flex gap-2">
                  <GlassButton size="sm" variant="cta" onClick={() => sendReply(m.id)}>
                    Send Email Reply
                  </GlassButton>
                  <GlassButton size="sm" variant="ghost" onClick={() => setReplyingId(null)}>
                    Cancel
                  </GlassButton>
                </div>
              </div>
            )}
          </GlassCard>
        ))
      )}
    </div>
  );
}
