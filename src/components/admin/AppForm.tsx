"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { GlassToggle } from "@/components/glass/GlassToggle";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

interface AppFormProps {
  initial?: {
    id: string;
    name: string;
    slug: string;
    shortDescription: string;
    fullDescription: string;
    platform: "ANDROID" | "WINDOWS" | "CROSS_PLATFORM";
    status: "DRAFT" | "PUBLISHED" | "COMING_SOON" | "ARCHIVED";
    githubRepoUrl: string | null;
    playStoreUrl: string | null;
    privacyPolicyUrl: string | null;
    featured: boolean;
    tags: string[];
    features: string[];
  };
}

export function AppForm({ initial }: AppFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [shortDescription, setShortDescription] = useState(initial?.shortDescription ?? "");
  const [fullDescription, setFullDescription] = useState(initial?.fullDescription ?? "");
  const [platform, setPlatform] = useState(initial?.platform ?? "ANDROID");
  const [status, setStatus] = useState(initial?.status ?? "DRAFT");
  const [githubRepoUrl, setGithubRepoUrl] = useState(initial?.githubRepoUrl ?? "");
  const [playStoreUrl, setPlayStoreUrl] = useState(initial?.playStoreUrl ?? "");
  const [privacyPolicyUrl, setPrivacyPolicyUrl] = useState(initial?.privacyPolicyUrl ?? "");
  const [tagsText, setTagsText] = useState(initial?.tags.join(", ") ?? "");
  const [featuresText, setFeaturesText] = useState(initial?.features.join("\n") ?? "");
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      name,
      slug,
      shortDescription,
      fullDescription,
      platform,
      status,
      githubRepoUrl,
      playStoreUrl,
      privacyPolicyUrl,
      featured,
      tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean),
      features: featuresText.split("\n").map((f) => f.trim()).filter(Boolean),
    };

    const res = await fetch(initial ? `/api/apps/${initial.id}` : "/api/apps", {
      method: initial ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);
    if (!res.ok) {
      setFeedback("Could not save app. Check required fields.");
      return;
    }
    const data = await res.json();
    if (!initial && data.app?.id) {
      router.push(`/admin/apps/${data.app.id}`);
    } else {
      setFeedback("Saved changes.");
      router.refresh();
    }
  }

  async function handleDeleteApp() {
    if (!initial) return;
    setDeleting(true);
    const res = await fetch(`/api/apps/${initial.id}`, { method: "DELETE" });
    setDeleting(false);
    if (res.ok) {
      setConfirmDeleteOpen(false);
      router.push("/admin/apps");
      router.refresh();
    } else {
      setConfirmDeleteOpen(false);
      setFeedback("Could not delete app. Please try again.");
    }
  }

  return (
    <GlassCard className="p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="App Name" className="glass-input" />
          <input required value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="url-slug" className="glass-input font-mono" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <select value={platform} onChange={(e) => setPlatform(e.target.value as "ANDROID" | "WINDOWS" | "CROSS_PLATFORM")} className="glass-input">
            <option value="ANDROID">Android</option>
            <option value="WINDOWS">Windows</option>
            <option value="CROSS_PLATFORM">Cross-Platform</option>
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value as "DRAFT" | "PUBLISHED" | "COMING_SOON" | "ARCHIVED")} className="glass-input">
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Released</option>
            <option value="COMING_SOON">Coming Soon</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
        <input required value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} placeholder="Short description (1–2 sentences)" className="glass-input" />
        <textarea required rows={5} value={fullDescription} onChange={(e) => setFullDescription(e.target.value)} placeholder="Full app description" className="glass-input" />
        <textarea rows={4} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} placeholder="Features (one per line)" className="glass-input" />
        <input value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="Tags (comma-separated)" className="glass-input" />
        <div className="grid gap-4 sm:grid-cols-3">
          <input value={githubRepoUrl} onChange={(e) => setGithubRepoUrl(e.target.value)} placeholder="GitHub Repo URL" className="glass-input" />
          <input value={playStoreUrl} onChange={(e) => setPlayStoreUrl(e.target.value)} placeholder="Play Store URL" className="glass-input" />
          <input value={privacyPolicyUrl} onChange={(e) => setPrivacyPolicyUrl(e.target.value)} placeholder="Privacy Policy URL" className="glass-input" />
        </div>
        <GlassToggle checked={featured} onChange={setFeatured} label="Feature on Home page" />
        {feedback && <p className="text-sm font-semibold text-olive">{feedback}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <GlassButton type="submit" variant="primary" disabled={saving}>
            {saving ? "Saving..." : initial ? "Save Changes" : "Create App"}
          </GlassButton>
          {initial && (
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="inline-flex items-center gap-2 rounded-2xl border border-burnt/35 bg-burnt/10 px-4 py-2.5 text-sm font-semibold text-burnt-700 hover:bg-burnt/20 transition-colors"
            >
              <Trash2 className="h-4 w-4" /> Delete App
            </button>
          )}
        </div>
      </form>

      {initial && (
        <ConfirmDialog
          open={confirmDeleteOpen}
          title={`Delete ${initial.name}?`}
          description={`This will permanently delete "${initial.name}" along with all of its release versions, files, screenshots, and download logs. This cannot be undone.`}
          confirmLabel="Delete App"
          loading={deleting}
          onConfirm={handleDeleteApp}
          onCancel={() => setConfirmDeleteOpen(false)}
        />
      )}
    </GlassCard>
  );
}
