"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, ImagePlus, Trash2, X } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { GlassToggle } from "@/components/glass/GlassToggle";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { PermissionsEditor } from "@/components/admin/PermissionsEditor";
import type { AppPermission } from "@/lib/app-permissions";
import { validateImageUpload } from "@/lib/upload-rules";

interface AppFormProps {
  initial?: {
    id: string;
    name: string;
    slug: string;
    iconUrl: string | null;
    shortDescription: string;
    fullDescription: string;
    platform: "ANDROID" | "WINDOWS" | "CROSS_PLATFORM";
    status: "DRAFT" | "PUBLISHED" | "COMING_SOON" | "ARCHIVED";
    githubRepoUrl: string | null;
    playStoreUrl: string | null;
    privacyPolicyUrl: string | null;
    latestVersion: string | null;
    latestChangelog: string | null;
    minOsVersion: string | null;
    fileSizeLabel: string | null;
    permissions: AppPermission[];
    featured: boolean;
    tags: string[];
    features: string[];
  };
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function AppForm({ initial }: AppFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const [iconUrl, setIconUrl] = useState(initial?.iconUrl ?? "");
  const [iconError, setIconError] = useState<string | null>(null);
  const [shortDescription, setShortDescription] = useState(initial?.shortDescription ?? "");
  const [fullDescription, setFullDescription] = useState(initial?.fullDescription ?? "");
  const [platform, setPlatform] = useState<"ANDROID" | "WINDOWS" | "CROSS_PLATFORM">(
    initial?.platform ?? "ANDROID"
  );
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED" | "COMING_SOON" | "ARCHIVED">(
    initial?.status ?? "DRAFT"
  );
  const [githubRepoUrl, setGithubRepoUrl] = useState(initial?.githubRepoUrl ?? "");
  const [playStoreUrl, setPlayStoreUrl] = useState(initial?.playStoreUrl ?? "");
  const [privacyPolicyUrl, setPrivacyPolicyUrl] = useState(initial?.privacyPolicyUrl ?? "");
  const [latestVersion, setLatestVersion] = useState(initial?.latestVersion ?? "");
  const [latestChangelog, setLatestChangelog] = useState(initial?.latestChangelog ?? "");
  const [minOsVersion, setMinOsVersion] = useState(initial?.minOsVersion ?? "");
  const [fileSizeLabel, setFileSizeLabel] = useState(initial?.fileSizeLabel ?? "");
  const [permissions, setPermissions] = useState<AppPermission[]>(initial?.permissions ?? []);
  const [tagsText, setTagsText] = useState(initial?.tags.join(", ") ?? "");
  const [featuresText, setFeaturesText] = useState(initial?.features.join("\n") ?? "");
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function handleNameChange(nextName: string) {
    setName(nextName);
    if (!initial && !slugTouched) {
      setSlug(slugify(nextName));
    }
  }

  function handleIconFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setIconError(null);

    const check = validateImageUpload({
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
    });
    if (!check.ok) {
      setIconError(check.error);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setIconUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      name,
      slug,
      iconUrl,
      shortDescription,
      fullDescription,
      platform,
      status,
      githubRepoUrl,
      playStoreUrl,
      privacyPolicyUrl,
      latestVersion,
      latestChangelog,
      minOsVersion,
      fileSizeLabel,
      permissions,
      featured,
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      features: featuresText
        .split("\n")
        .map((f) => f.trim())
        .filter(Boolean),
    };

    const res = await fetch(initial ? `/api/apps/${initial.id}` : "/api/apps", {
      method: initial ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);
    if (!res.ok) {
      setFeedback({
        type: "error",
        text: "Could not save app. Check required fields (name, slug, short description >= 10 chars, about >= 20 chars).",
      });
      return;
    }

    const data = await res.json();
    if (!initial && data.app?.id) {
      router.push(`/admin/apps/${data.app.id}`);
    } else {
      setFeedback({ type: "ok", text: "Saved changes." });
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
      setFeedback({ type: "error", text: "Could not delete app. Please try again." });
    }
  }

  return (
    <GlassCard className="p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <h2 className="font-display text-lg font-bold text-forest">Basic Info</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 block">
              <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
                App Name *
              </span>
              <input
                required
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. MUSE Music"
                className="glass-input"
              />
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
                URL Slug *
              </span>
              <input
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                placeholder="muse-music"
                className="glass-input font-mono"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 block">
              <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
                Platform *
              </span>
              <select
                value={platform}
                onChange={(e) =>
                  setPlatform(e.target.value as "ANDROID" | "WINDOWS" | "CROSS_PLATFORM")
                }
                className="glass-input"
              >
                <option value="ANDROID">Android</option>
                <option value="WINDOWS">Windows</option>
                <option value="CROSS_PLATFORM">Cross-Platform</option>
              </select>
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
                Status *
              </span>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(
                    e.target.value as "DRAFT" | "PUBLISHED" | "COMING_SOON" | "ARCHIVED"
                  )
                }
                className="glass-input"
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Released</option>
                <option value="COMING_SOON">Coming Soon</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </label>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
              App Icon (Upload JPG/PNG/WebP max 2 MB or paste URL)
            </span>
            <div className="flex flex-wrap items-center gap-3">
              {iconUrl ? (
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-forest/20 bg-cream">
                  <img
                    src={iconUrl}
                    alt="App icon preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setIconUrl("")}
                    aria-label="Remove icon"
                    className="absolute right-0.5 top-0.5 rounded-full bg-forest/80 p-0.5 text-cream"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-dashed border-forest/25 bg-cream/60 text-xs font-semibold text-forest/60">
                  Icon
                </div>
              )}

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-forest/20 bg-cream/80 px-3.5 py-2 text-xs font-bold text-forest hover:bg-olive/10">
                <ImagePlus className="h-4 w-4 text-olive" />
                Upload Icon
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                  onChange={handleIconFileSelect}
                  className="hidden"
                />
              </label>

              <input
                value={iconUrl.startsWith("data:") ? "" : iconUrl}
                onChange={(e) => setIconUrl(e.target.value)}
                placeholder="Or paste https://... icon URL"
                className="glass-input flex-1 min-w-[200px]"
              />
            </div>
            {iconError && <p className="text-xs font-semibold text-burnt-700">{iconError}</p>}
          </div>
        </div>

        <div className="space-y-4 border-t border-forest/12 pt-5">
          <h2 className="font-display text-lg font-bold text-forest">Description &amp; Features</h2>

          <label className="space-y-1.5 block">
            <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
              Short Description * (1–2 sentences)
            </span>
            <input
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Fast, offline-first Android music player..."
              className="glass-input"
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
              About (Full Description) *
            </span>
            <textarea
              required
              rows={5}
              value={fullDescription}
              onChange={(e) => setFullDescription(e.target.value)}
              placeholder="Write a clear overview of what the app does, how it works, and who it's built for..."
              className="glass-input"
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
              Key Features (one per line)
            </span>
            <textarea
              rows={4}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              placeholder={"Offline playback\nSynced lyrics\nMaterial You theming"}
              className="glass-input"
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
              Tags (comma-separated)
            </span>
            <input
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="music, offline, kotlin, compose"
              className="glass-input"
            />
          </label>
        </div>

        <div className="space-y-4 border-t border-forest/12 pt-5">
          <h2 className="font-display text-lg font-bold text-forest">
            Release Metadata &amp; Links
          </h2>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="space-y-1.5 block">
              <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
                Version
              </span>
              <input
                value={latestVersion}
                onChange={(e) => setLatestVersion(e.target.value)}
                placeholder="e.g. 1.3.2"
                className="glass-input font-mono"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
                Minimum OS Version
              </span>
              <input
                value={minOsVersion}
                onChange={(e) => setMinOsVersion(e.target.value)}
                placeholder={platform === "WINDOWS" ? "Windows 10 / 11" : "Android 8.0+"}
                className="glass-input"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
                File Size
              </span>
              <input
                value={fileSizeLabel}
                onChange={(e) => setFileSizeLabel(e.target.value)}
                placeholder="e.g. 14.2 MB"
                className="glass-input font-mono"
              />
            </label>
          </div>

          <label className="space-y-1.5 block">
            <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
              Changelog / What&apos;s New
            </span>
            <textarea
              rows={3}
              value={latestChangelog}
              onChange={(e) => setLatestChangelog(e.target.value)}
              placeholder="Summary of changes in this version..."
              className="glass-input"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="space-y-1.5 block">
              <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
                Repository URL
              </span>
              <input
                value={githubRepoUrl}
                onChange={(e) => setGithubRepoUrl(e.target.value)}
                placeholder="https://github.com/sourabh589/..."
                className="glass-input"
              />
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
                Play Store URL
              </span>
              <input
                value={playStoreUrl}
                onChange={(e) => setPlayStoreUrl(e.target.value)}
                placeholder="Optional Play Store link"
                className="glass-input"
              />
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
                Privacy Policy URL
              </span>
              <input
                value={privacyPolicyUrl}
                onChange={(e) => setPrivacyPolicyUrl(e.target.value)}
                placeholder="/privacy or https://..."
                className="glass-input"
              />
            </label>
          </div>
        </div>

        <div className="border-t border-forest/12 pt-5">
          <PermissionsEditor
            platform={platform}
            value={permissions}
            onChange={setPermissions}
          />
        </div>

        <GlassToggle checked={featured} onChange={setFeatured} label="Feature on Home page" />

        {!initial && (
          <p className="text-xs text-forest/75">
            Save the app first to upload screenshots and release binaries on the next screen.
          </p>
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
