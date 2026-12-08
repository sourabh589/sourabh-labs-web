"use client";

import { useState, type FormEvent } from "react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";

export function SettingsForm({ initial }: { initial: { siteName?: string; ownerName?: string; tagline?: string; bio?: string; avatarUrl?: string | null; contactEmail?: string; githubOrgUrl?: string; seoTitle?: string; seoDescription?: string } | null }) {
  const [form, setForm] = useState({
    siteName: initial?.siteName ?? "Sourabh Labs",
    ownerName: initial?.ownerName ?? "Sourabh Samaddar",
    tagline: initial?.tagline ?? "Apps, built with care.",
    bio: initial?.bio ?? "",
    avatarUrl: initial?.avatarUrl ?? "",
    contactEmail: initial?.contactEmail ?? "",
    githubOrgUrl: initial?.githubOrgUrl ?? "https://github.com/sourabh589",
    seoTitle: initial?.seoTitle ?? "Sourabh Labs â€” Apps, built with care.",
    seoDescription: initial?.seoDescription ?? "",
  });
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaved(false);
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        defaultTheme: "LIGHT",
        socialLinks: { github: form.githubOrgUrl },
      }),
    });
    if (res.ok) setSaved(true);
  }

  return (
    <GlassCard className="p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <input value={form.siteName} onChange={(e) => setForm({ ...form, siteName: e.target.value })} placeholder="Site Name" className="glass-input" />
          <input value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} placeholder="Owner Name" className="glass-input" />
        </div>
        <input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} placeholder="Tagline" className="glass-input" />
        <input value={form.avatarUrl} onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })} placeholder="Profile Photo URL (or drop public/images/profile.jpg)" className="glass-input" />
        <textarea rows={4} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Developer bio" className="glass-input" />
        <div className="grid gap-4 sm:grid-cols-2">
          <input value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} placeholder="Contact Email" className="glass-input" />
          <input value={form.githubOrgUrl} onChange={(e) => setForm({ ...form, githubOrgUrl: e.target.value })} placeholder="GitHub Org URL" className="glass-input" />
        </div>
        <input value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} placeholder="Default SEO Title" className="glass-input" />
        <textarea rows={2} value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} placeholder="Default SEO Description" className="glass-input" />
        {saved && <p className="text-sm font-semibold text-olive">Settings updated.</p>}
        <GlassButton type="submit" variant="primary">Save Site Settings</GlassButton>
      </form>
    </GlassCard>
  );
}

