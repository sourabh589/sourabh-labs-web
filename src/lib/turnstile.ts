export function isPlaceholderKey(val?: string | null): boolean {
  if (!val) return true;
  const trimmed = val.trim();
  if (!trimmed) return true;
  return /xxxx|replace|your[-_]/i.test(trimmed);
}

export async function verifyTurnstile(
  token: string,
  ip?: string
): Promise<{ ok: boolean; reason?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (isPlaceholderKey(secret)) {
    return {
      ok: false,
      reason:
        "Spam verification is not configured yet. Please add a valid TURNSTILE_SECRET_KEY in .env.local.",
    };
  }

  const form = new URLSearchParams();
  form.append("secret", secret!);
  form.append("response", token);
  if (ip) form.append("remoteip", ip);

  const res = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    { method: "POST", body: form }
  );
  const data = (await res.json()) as { success?: boolean };
  if (!data.success) {
    return { ok: false, reason: "Spam verification failed. Please complete the check and try again." };
  }
  return { ok: true };
}
