"use client";

import { useState, type FormEvent } from "react";
import Script from "next/script";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { ScrollReveal } from "@/components/motion/MotionPrimitives";

const RAW_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";
const HAS_VALID_SITE_KEY =
  RAW_SITE_KEY.length > 0 && !/xxxx|replace|your[-_]/i.test(RAW_SITE_KEY);

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", body: "", website: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!HAS_VALID_SITE_KEY) {
      setStatus("error");
      setFeedback(
        "Contact form spam protection isn't configured yet. Add your Cloudflare Turnstile Site Key and Secret Key to .env.local."
      );
      return;
    }

    const tokenInput = document.querySelector<HTMLInputElement>(
      'input[name="cf-turnstile-response"]'
    );
    const token = tokenInput?.value?.trim();
    if (!token) {
      setStatus("error");
      setFeedback("Please complete the human verification check before sending.");
      return;
    }

    setStatus("sending");
    setFeedback("");

    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, turnstileToken: token }),
    });

    if (res.ok) {
      setStatus("sent");
      setFeedback("Message sent! It has been saved and I'll reply by email soon.");
      setForm({ name: "", email: "", subject: "", body: "", website: "" });
    } else {
      const err = await res.json().catch(() => ({}));
      setStatus("error");
      setFeedback(err.error || "Could not send message. Please try again.");
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {HAS_VALID_SITE_KEY && (
        <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
      )}

      <ScrollReveal>
        <div>
          <h1 className="font-display text-4xl font-bold text-forest">Get in Touch</h1>
          <p className="mt-2 text-forest/85">
            Bug report, feature request, or collaboration? Drop a message below.
          </p>
        </div>
      </ScrollReveal>

      <ScrollReveal delay={0.08}>
        <GlassCard strength="strong" className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className="hidden"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                placeholder="Your Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="glass-input"
              />
              <input
                required
                type="email"
                placeholder="Your Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="glass-input"
              />
            </div>

            <input
              required
              placeholder="Subject"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="glass-input"
            />

            <textarea
              required
              rows={5}
              placeholder="Write your message..."
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              className="glass-input"
            />

            {HAS_VALID_SITE_KEY ? (
              <div
                className="cf-turnstile"
                data-sitekey={RAW_SITE_KEY}
                data-theme="light"
              />
            ) : (
              <div className="flex items-start gap-2.5 rounded-2xl border border-burnt/35 bg-burnt/10 p-3.5 text-sm text-burnt-700">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                <span>
                  Turnstile spam protection is not configured yet. Add valid{" "}
                  <code className="font-mono text-xs">NEXT_PUBLIC_TURNSTILE_SITE_KEY</code> and{" "}
                  <code className="font-mono text-xs">TURNSTILE_SECRET_KEY</code> values in{" "}
                  <code className="font-mono text-xs">.env.local</code>.
                </span>
              </div>
            )}

            {feedback && (
              <p
                className={`flex items-center gap-2 text-sm font-semibold ${
                  status === "error" ? "text-burnt-700" : "text-olive"
                }`}
              >
                {status === "error" ? (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                )}
                {feedback}
              </p>
            )}

            <GlassButton
              type="submit"
              variant="cta"
              size="lg"
              disabled={status === "sending" || !HAS_VALID_SITE_KEY}
            >
              <Send className="h-4 w-4" />
              {status === "sending" ? "Sending..." : "Send Message"}
            </GlassButton>
          </form>
        </GlassCard>
      </ScrollReveal>
    </div>
  );
}
