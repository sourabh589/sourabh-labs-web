"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Lock, ShieldCheck } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { GradientBlobs } from "@/components/glass/GradientBlobs";
import { SourabhLabsLogo } from "@/components/brand/SourabhLabsLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [needs2FA, setNeeds2FA] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        totpCode: needs2FA ? totpCode : undefined,
        redirect: false,
      });

      setLoading(false);
      if (res?.code === "2FA_REQUIRED" || res?.error === "2FA_REQUIRED") {
        setNeeds2FA(true);
        return;
      }
      if (res?.code === "TOO_MANY_ATTEMPTS" || res?.error === "TOO_MANY_ATTEMPTS") {
        setError("Too many failed login attempts. Please wait 5 minutes and try again.");
        return;
      }
      if (res?.error) {
        setError("Invalid email, password, or verification code.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setLoading(false);
      setError("Too many login attempts or network error. Please try again shortly.");
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center p-6">
      <GradientBlobs />
      <GlassCard strength="strong" className="w-full max-w-md p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <SourabhLabsLogo />
          <h1 className="mt-5 font-display text-2xl font-bold text-forest">Admin Console</h1>
          <p className="mt-1 text-sm text-forest/80">
            Sign in to manage apps, releases, roadmap, and messages.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-forest/80">
              Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="glass-input"
              placeholder="admin@sourabhlabs.dev"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-forest/80">
              Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="glass-input"
              placeholder="••••••••••••"
            />
          </div>

          {needs2FA && (
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-olive">
                <ShieldCheck className="h-4 w-4" /> Authenticator Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                className="glass-input font-mono tracking-[0.25em]"
                placeholder="000000"
              />
            </div>
          )}

          {error && (
            <p className="rounded-xl border border-burnt/40 bg-burnt/12 px-3.5 py-2.5 text-sm font-semibold text-burnt-700">
              {error}
            </p>
          )}

          <GlassButton type="submit" variant="primary" size="lg" disabled={loading} className="w-full">
            <Lock className="h-4 w-4" />
            {loading ? "Verifying..." : "Sign In"}
          </GlassButton>
        </form>
      </GlassCard>
    </main>
  );
}
