"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Globe, Mail, User } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";

interface SettingsInitial {
  siteName?: string | null;
  ownerName?: string | null;
  tagline?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  contactEmail?: string | null;
  githubOrgUrl?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
}

export function SettingsForm({ initial }: { initial: SettingsInitial | null }) {
  const router = useRouter();
  const [form, setForm] = useState({
    siteName: initial?.siteName ?? "Sourabh Labs",
    ownerName: initial?.ownerName ?? "Sourabh Samaddar",
    tagline: initial?.tagline ?? "Apps, built with care.",
    bio: initial?.bio ?? "",
    avatarUrl: initial?.avatarUrl ?? "",
    contactEmail: initial?.contactEmail ?? "",
    githubOrgUrl: initial?.githubOrgUrl ?? "https://github.com/sourabh589",
    seoTitle: initial?.seoTitle ?? "Sourabh Labs — Apps, built with care.",
    seoDescription: initial?.seoDescription ?? "",
  });
  const [previewBroken, setPreviewBroken] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({});
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );

  function validate(): Partial<Record<keyof typeof form, string>> {
    const next: Partial<Record<keyof typeof form, string>> = {};
    if (form.siteName.trim().length < 2) next.siteName = "Site name must be at least 2 characters.";
    if (form.ownerName.trim().length < 2) next.ownerName = "Owner name must be at least 2 characters.";
    if (form.tagline.trim().length < 3) next.tagline = "Tagline must be at least 3 characters.";
    if (form.bio.trim().length < 10) next.bio = "Bio must be at least 10 characters.";
    if (form.avatarUrl.trim()) {
      try {
        const parsed = new URL(form.avatarUrl.trim());
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
          next.avatarUrl = "Photo URL must start with https:// or http://.";
        }
      } catch {
        next.avatarUrl = "Enter a valid image URL (e.g. https://avatars.githubusercontent.com/...).";
      }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
      next.contactEmail = "Enter a valid contact email address.";
    }
    try {
      new URL(form.githubOrgUrl.trim());
    } catch {
      next.githubOrgUrl = "Enter a valid GitHub URL (https://github.com/...).";
    }
    if (form.seoTitle.trim().length < 5) next.seoTitle = "SEO title must be at least 5 characters.";
    if (form.seoDescription.trim().length < 10) {
      next.seoDescription = "SEO description must be at least 10 characters.";
    }
    return next;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setFeedback({ type: "error", text: "Please fix the highlighted fields before saving." });
      return;
    }

    setSaving(true);
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        siteName: form.siteName.trim(),
        ownerName: form.ownerName.trim(),
        tagline: form.tagline.trim(),
        bio: form.bio.trim(),
        avatarUrl: form.avatarUrl.trim(),
        contactEmail: form.contactEmail.trim(),
        githubOrgUrl: form.githubOrgUrl.trim(),
        seoTitle: form.seoTitle.trim(),
        seoDescription: form.seoDescription.trim(),
        defaultTheme: "LIGHT",
        socialLinks: { github: form.githubOrgUrl.trim() },
      }),
    });

    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "error", text: "Could not save settings. Please check your inputs." });
      return;
    }

    setFeedback({ type: "ok", text: "Site settings saved successfully." });
    router.refresh();
  }

  const initials = form.ownerName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "SL";

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {/* Profile Section */}
      <GlassCard className="p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-forest/12 pb-3">
          <User className="h-5 w-5 text-olive" />
          <div>
            <h2 className="font-display text-lg font-bold text-forest">Profile</h2>
            <p className="text-xs text-forest/75">
              Public brand identity, avatar photo, and developer bio shown on Home and About.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          {form.avatarUrl.trim() && !previewBroken ? (
            <img
              src={form.avatarUrl.trim()}
              alt={`${form.ownerName} preview`}
              width={72}
              height={72}
              onError={() => setPreviewBroken(true)}
              className="h-18 w-18 h-[72px] w-[72px] shrink-0 rounded-full border-2 border-olive/35 object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full border-2 border-olive/30 bg-olive/15 font-display text-xl font-bold text-forest">
              {initials}
            </div>
          )}

          <label className="block flex-1 space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
              Profile Photo URL
            </span>
            <input
              type="url"
              value={form.avatarUrl}
              onChange={(e) => {
                setPreviewBroken(false);
                setForm({ ...form, avatarUrl: e.target.value });
              }}
              placeholder="https://avatars.githubusercontent.com/u/..."
              className="glass-input"
            />
            {errors.avatarUrl ? (
              <p className="text-xs font-semibold text-burnt-700">{errors.avatarUrl}</p>
            ) : previewBroken && form.avatarUrl.trim() ? (
              <p className="text-xs font-semibold text-burnt-700">
                Could not load preview from this URL. Check that it is a direct image link.
              </p>
            ) : (
              <p className="text-[11px] text-forest/70">
                Leave blank to use <code>public/images/profile.jpg</code> if present.
              </p>
            )}
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
              Site Name *
            </span>
            <input
              required
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              placeholder="Sourabh Labs"
              className="glass-input"
            />
            {errors.siteName && (
              <p className="text-xs font-semibold text-burnt-700">{errors.siteName}</p>
            )}
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
              Owner Name *
            </span>
            <input
              required
              value={form.ownerName}
              onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
              placeholder="Sourabh Samaddar"
              className="glass-input"
            />
            {errors.ownerName && (
              <p className="text-xs font-semibold text-burnt-700">{errors.ownerName}</p>
            )}
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
            Tagline *
          </span>
          <input
            required
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            placeholder="Apps, built with care."
            className="glass-input"
          />
          {errors.tagline && (
            <p className="text-xs font-semibold text-burnt-700">{errors.tagline}</p>
          )}
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
            Developer Bio *
          </span>
          <textarea
            required
            rows={4}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Tell visitors about your background and the software you build..."
            className="glass-input"
          />
          {errors.bio && <p className="text-xs font-semibold text-burnt-700">{errors.bio}</p>}
        </label>
      </GlassCard>

      {/* Contact Section */}
      <GlassCard className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-forest/12 pb-3">
          <Mail className="h-5 w-5 text-olive" />
          <div>
            <h2 className="font-display text-lg font-bold text-forest">Contact</h2>
            <p className="text-xs text-forest/75">
              Public contact email and GitHub links displayed across the site.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
              Contact Email *
            </span>
            <input
              required
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              placeholder="you@example.com"
              className="glass-input"
            />
            {errors.contactEmail && (
              <p className="text-xs font-semibold text-burnt-700">{errors.contactEmail}</p>
            )}
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
              GitHub Profile / Org URL *
            </span>
            <input
              required
              type="url"
              value={form.githubOrgUrl}
              onChange={(e) => setForm({ ...form, githubOrgUrl: e.target.value })}
              placeholder="https://github.com/sourabh589"
              className="glass-input"
            />
            {errors.githubOrgUrl && (
              <p className="text-xs font-semibold text-burnt-700">{errors.githubOrgUrl}</p>
            )}
          </label>
        </div>
      </GlassCard>

      {/* SEO Section */}
      <GlassCard className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-forest/12 pb-3">
          <Globe className="h-5 w-5 text-olive" />
          <div>
            <h2 className="font-display text-lg font-bold text-forest">SEO &amp; Metadata</h2>
            <p className="text-xs text-forest/75">
              Default title and meta description shown in search engines and link previews.
            </p>
          </div>
        </div>

        <label className="block space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
              Default SEO Title *
            </span>
            <span className="font-mono text-[11px] text-forest/65">
              {form.seoTitle.length}/120
            </span>
          </div>
          <input
            required
            maxLength={120}
            value={form.seoTitle}
            onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
            placeholder="Sourabh Labs — Apps, built with care."
            className="glass-input"
          />
          {errors.seoTitle && (
            <p className="text-xs font-semibold text-burnt-700">{errors.seoTitle}</p>
          )}
        </label>

        <label className="block space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
              Default SEO Description *
            </span>
            <span className="font-mono text-[11px] text-forest/65">
              {form.seoDescription.length}/300
            </span>
          </div>
          <textarea
            required
            rows={3}
            maxLength={300}
            value={form.seoDescription}
            onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
            placeholder="Independent Android and Windows software built by Sourabh Samaddar..."
            className="glass-input"
          />
          {errors.seoDescription && (
            <p className="text-xs font-semibold text-burnt-700">{errors.seoDescription}</p>
          )}
        </label>
      </GlassCard>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-2xl border p-3.5 text-sm font-semibold ${
            feedback.type === "error"
              ? "border-burnt/40 bg-burnt/12 text-burnt-700"
              : "border-olive/40 bg-olive/12 text-olive"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div>
        <GlassButton type="submit" variant="primary" disabled={saving}>
          {saving ? "Saving Settings..." : "Save Site Settings"}
        </GlassButton>
      </div>
    </form>
  );
}
