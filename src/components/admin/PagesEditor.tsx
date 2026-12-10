"use client";

import { useState } from "react";
import { CheckCircle2, ExternalLink, FileText, RotateCcw, Save, AlertTriangle } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import type { EditablePageSlug, PageContentData } from "@/lib/page-content";

const TAB_LABELS: Record<EditablePageSlug, string> = {
  about: "About",
  terms: "Terms & Conditions",
  privacy: "Privacy Policy",
};

export function PagesEditor({ initialPages }: { initialPages: PageContentData[] }) {
  const [pages, setPages] = useState<PageContentData[]>(initialPages);
  const [activeSlug, setActiveSlug] = useState<EditablePageSlug>("about");
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const current = pages.find((p) => p.slug === activeSlug) ?? pages[0];

  function updateField(field: "title" | "subtitle" | "body", value: string) {
    setPages((prev) =>
      prev.map((p) => (p.slug === activeSlug ? { ...p, [field]: value } : p))
    );
  }

  async function handleSave() {
    if (!current) return;
    setSaving(true);
    setFeedback(null);
    const res = await fetch("/api/admin/pages", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: current.slug,
        title: current.title,
        subtitle: current.subtitle,
        body: current.body,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "error", text: data.error || "Could not save page." });
      return;
    }
    setPages((prev) => prev.map((p) => (p.slug === activeSlug ? data.page : p)));
    setFeedback({
      type: "ok",
      text: `${TAB_LABELS[activeSlug]} updated and live on /${activeSlug}.`,
    });
  }

  async function handleReset() {
    if (!current) return;
    setResetting(true);
    setFeedback(null);
    const res = await fetch("/api/admin/pages", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: current.slug }),
    });
    const data = await res.json();
    setResetting(false);
    if (!res.ok) {
      setFeedback({ type: "error", text: data.error || "Could not reset page." });
      return;
    }
    setPages((prev) => prev.map((p) => (p.slug === activeSlug ? data.page : p)));
    setFeedback({
      type: "ok",
      text: `${TAB_LABELS[activeSlug]} reset to built-in default.`,
    });
  }

  if (!current) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {(["about", "terms", "privacy"] as EditablePageSlug[]).map((slug) => {
          const active = slug === activeSlug;
          return (
            <button
              key={slug}
              type="button"
              onClick={() => {
                setActiveSlug(slug);
                setFeedback(null);
              }}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${
                active
                  ? "bg-olive text-cream shadow-sm"
                  : "glass-subtle text-forest hover:bg-cream/80"
              }`}
            >
              <FileText className="h-4 w-4" />
              {TAB_LABELS[slug]}
            </button>
          );
        })}
      </div>

      <GlassCard className="p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest/12 pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-forest">
              {TAB_LABELS[current.slug]}
            </h2>
            <p className="text-xs text-forest/70">
              {current.isCustomized
                ? "Custom content saved in database"
                : "Using built-in default content"}
            </p>
          </div>
          <a
            href={`/${current.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-forest/15 bg-cream/70 px-3 py-1.5 text-xs font-semibold text-olive hover:bg-cream"
          >
            View Live /{current.slug} <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-forest/80">
              Page Title
            </label>
            <input
              type="text"
              value={current.title}
              onChange={(e) => updateField("title", e.target.value)}
              className="glass-input"
              placeholder="Page title"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-forest/80">
              Subtitle / Last Updated
            </label>
            <input
              type="text"
              value={current.subtitle}
              onChange={(e) => updateField("subtitle", e.target.value)}
              className="glass-input"
              placeholder="Last updated: December 10, 2026"
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-forest/80">
              Page Content
            </label>
            <span className="text-[11px] text-forest/65">
              Use <code>## Heading</code>, <code>- Bullet</code>, <code>**bold**</code>
            </span>
          </div>
          <textarea
            rows={18}
            value={current.body}
            onChange={(e) => updateField("body", e.target.value)}
            className="glass-input font-mono text-xs leading-relaxed"
          />
        </div>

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

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <GlassButton
            type="button"
            variant="glass"
            size="sm"
            disabled={resetting || saving}
            onClick={handleReset}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {resetting ? "Resetting..." : "Reset to Default"}
          </GlassButton>

          <GlassButton
            type="button"
            variant="primary"
            disabled={saving || resetting}
            onClick={handleSave}
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save & Publish"}
          </GlassButton>
        </div>
      </GlassCard>
    </div>
  );
}
