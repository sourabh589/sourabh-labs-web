"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Copy, KeyRound, ShieldCheck } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";

export function TwoFactorCard({ initialEnabled }: { initialEnabled: boolean }) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [setupSecret, setSetupSecret] = useState<string | null>(null);
  const [otpauthUrl, setOtpauthUrl] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );

  async function startSetup() {
    setLoading(true);
    setFeedback(null);
    const res = await fetch("/api/admin/2fa", { method: "POST" });
    setLoading(false);
    if (!res.ok) {
      setFeedback({ type: "error", text: "Could not start 2FA setup." });
      return;
    }
    const data = await res.json();
    setSetupSecret(data.secret);
    setOtpauthUrl(data.otpauthUrl);
    setCode("");
  }

  async function confirmEnable() {
    if (!setupSecret || code.trim().length !== 6) return;
    setLoading(true);
    setFeedback(null);
    const res = await fetch("/api/admin/2fa", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: setupSecret, code: code.trim() }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setFeedback({ type: "error", text: data.error || "Invalid code." });
      return;
    }
    setEnabled(true);
    setSetupSecret(null);
    setOtpauthUrl(null);
    setCode("");
    setFeedback({
      type: "ok",
      text: "Two-factor authentication is now active on your admin account.",
    });
  }

  async function handleDisable() {
    if (code.trim().length !== 6) return;
    setLoading(true);
    setFeedback(null);
    const res = await fetch("/api/admin/2fa", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: code.trim() }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setFeedback({ type: "error", text: data.error || "Invalid code." });
      return;
    }
    setEnabled(false);
    setCode("");
    setFeedback({ type: "ok", text: "Two-factor authentication has been disabled." });
  }

  async function copySecret() {
    if (!setupSecret) return;
    await navigator.clipboard.writeText(setupSecret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <GlassCard className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-forest/12 pb-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-olive" />
          <div>
            <h2 className="font-display text-lg font-bold text-forest">
              Two-Factor Authentication (TOTP)
            </h2>
            <p className="text-xs text-forest/75">
              Protect your admin login with Google Authenticator or any TOTP app.
            </p>
          </div>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            enabled ? "bg-olive text-cream" : "bg-forest/10 text-forest/80"
          }`}
        >
          {enabled ? "Enabled" : "Disabled"}
        </span>
      </div>

      {!enabled && !setupSecret && (
        <GlassButton type="button" variant="primary" disabled={loading} onClick={startSetup}>
          <KeyRound className="h-4 w-4" />
          {loading ? "Preparing..." : "Enable 2FA"}
        </GlassButton>
      )}

      {!enabled && setupSecret && (
        <div className="space-y-4 rounded-2xl border border-forest/15 bg-cream/70 p-4">
          <p className="text-xs font-semibold text-forest/85">
            1. Open Google Authenticator (or any TOTP app) → Tap <strong>+</strong> →{" "}
            <strong>Enter a setup key</strong> and paste this secret:
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <code className="flex-1 rounded-xl border border-forest/15 bg-white/70 px-3 py-2 font-mono text-xs font-bold text-forest break-all">
              {setupSecret}
            </code>
            <GlassButton type="button" size="sm" variant="glass" onClick={copySecret}>
              <Copy className="h-3.5 w-3.5" /> {copied ? "Copied" : "Copy"}
            </GlassButton>
          </div>

          {otpauthUrl && (
            <p className="text-xs text-forest/75">
              On mobile?{" "}
              <a href={otpauthUrl} className="font-bold text-olive link-underline">
                Open directly in Authenticator App →
              </a>
            </p>
          )}

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wide text-forest/80">
              2. Enter the 6-digit code from your app
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="000000"
                className="glass-input w-40 font-mono tracking-[0.25em]"
              />
              <GlassButton
                type="button"
                variant="cta"
                disabled={loading || code.trim().length !== 6}
                onClick={confirmEnable}
              >
                {loading ? "Verifying..." : "Verify & Enable"}
              </GlassButton>
              <GlassButton
                type="button"
                variant="ghost"
                onClick={() => {
                  setSetupSecret(null);
                  setOtpauthUrl(null);
                  setCode("");
                }}
              >
                Cancel
              </GlassButton>
            </div>
          </div>
        </div>
      )}

      {enabled && (
        <div className="space-y-3 rounded-2xl border border-forest/15 bg-cream/60 p-4">
          <p className="text-xs font-semibold text-forest/80">
            To disable 2FA, enter a current 6-digit code from your authenticator app:
          </p>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="000000"
              className="glass-input w-40 font-mono tracking-[0.25em]"
            />
            <GlassButton
              type="button"
              variant="glass"
              disabled={loading || code.trim().length !== 6}
              onClick={handleDisable}
            >
              {loading ? "Disabling..." : "Disable 2FA"}
            </GlassButton>
          </div>
        </div>
      )}

      {feedback && (
        <p
          className={`flex items-center gap-2 text-sm font-semibold ${
            feedback.type === "error" ? "text-burnt-700" : "text-olive"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          {feedback.text}
        </p>
      )}
    </GlassCard>
  );
}
