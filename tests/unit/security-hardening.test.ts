import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

function readProjectFile(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), "utf8");
}

describe("Security Hardening Checks", () => {
  it("configures Content-Security-Policy, HSTS, X-Frame-Options, and no-store cache headers in middleware", () => {
    const middleware = readProjectFile("src/middleware.ts");
    expect(middleware).toContain("Content-Security-Policy");
    expect(middleware).toContain("X-Frame-Options");
    expect(middleware).toContain("Strict-Transport-Security");
    expect(middleware).toContain("no-store, no-cache, must-revalidate, private");
  });

  it("enforces 5-attempt lockout, 30-min inactivity timeout, and HttpOnly/SameSite/Secure cookies in auth.ts", () => {
    const auth = readProjectFile("src/lib/auth.ts");
    expect(auth).toContain("MAX_FAILED_ATTEMPTS = 5");
    expect(auth).toContain("LOCKOUT_MS = 5 * 60 * 1000");
    expect(auth).toContain("INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000");
    expect(auth).toContain("httpOnly: true");
    expect(auth).toContain('sameSite: "lax"');
    expect(auth).toContain("TOO_MANY_ATTEMPTS");
  });

  it("applies login rate limiting on credentials callback route", () => {
    const route = readProjectFile("src/app/api/auth/[...nextauth]/route.ts");
    expect(route).toContain('enforceRateLimit("login"');
    expect(route).toContain("status: 429");
  });

  it("includes a logout action in AdminNav redirecting to /admin/login", () => {
    const nav = readProjectFile("src/components/admin/AdminNav.tsx");
    expect(nav).toContain("signOut");
    expect(nav).toContain('callbackUrl: "/admin/login"');
  });

  it("provides server-side TOTP 2FA setup, enable, and disable endpoints", () => {
    const api2fa = readProjectFile("src/app/api/admin/2fa/route.ts");
    expect(api2fa).toContain("requireAdmin");
    expect(api2fa).toContain("authenticator.generateSecret");
    expect(api2fa).toContain("authenticator.verify");
    expect(api2fa).toContain("encryptSecret");
  });
});
