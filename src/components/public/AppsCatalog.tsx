"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Download, Search, Smartphone, Monitor } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { ScrollReveal } from "@/components/motion/MotionPrimitives";
import {
  getAppStatusBadgeClass,
  getAppStatusLabel,
  getPlatformLabel,
} from "@/lib/app-status";

export interface AppSummary {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  platform: string;
  status: string;
  downloadCount: number;
  tags: string[];
  resolvedIconUrl: string | null;
}

export function AppsCatalog({ apps }: { apps: AppSummary[] }) {
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState("ALL");
  const [status, setStatus] = useState("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps.filter((a) => {
      if (platform !== "ALL" && a.platform !== platform) return false;
      if (status !== "ALL" && a.status !== status) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.shortDescription.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [apps, query, platform, status]);

  return (
    <div className="space-y-6">
      <GlassCard className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-forest/70" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search apps, tags, or features..."
            className="glass-input pl-10"
          />
        </div>
        <select
          aria-label="Filter by platform"
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          className="glass-input sm:w-44"
        >
          <option value="ALL">All Platforms</option>
          <option value="ANDROID">Android</option>
          <option value="WINDOWS">Windows</option>
          <option value="CROSS_PLATFORM">Cross-Platform</option>
        </select>
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="glass-input sm:w-44"
        >
          <option value="ALL">All Statuses</option>
          <option value="PUBLISHED">Released</option>
          <option value="COMING_SOON">Coming Soon</option>
        </select>
      </GlassCard>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((app, i) => (
          <ScrollReveal key={app.id} delay={(i % 3) * 0.08} className="h-full">
            <Link href={`/apps/${app.slug}`} className="block h-full">
              <GlassCard interactive className="flex h-full flex-col p-6">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  <span className="rounded-full bg-olive text-cream px-3 py-1">
                    {getPlatformLabel(app.platform)}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${getAppStatusBadgeClass(
                      app.status
                    )}`}
                  >
                    {getAppStatusLabel(app.status)}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3.5">
                  {app.resolvedIconUrl ? (
                    <img
                      src={app.resolvedIconUrl}
                      alt={`${app.name} icon`}
                      width={48}
                      height={48}
                      className="h-12 w-12 rounded-2xl object-cover border border-forest/15 shadow-sm shrink-0"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-olive/15 text-olive border border-olive/20">
                      {app.platform === "WINDOWS" ? (
                        <Monitor className="h-5 w-5" />
                      ) : (
                        <Smartphone className="h-5 w-5" />
                      )}
                    </div>
                  )}
                  <h2 className="font-display text-2xl font-bold text-forest">{app.name}</h2>
                </div>

                <p className="mt-3 flex-1 text-sm leading-relaxed text-forest/85">
                  {app.shortDescription}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-forest/12 pt-3 text-xs">
                  {app.downloadCount > 0 ? (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-forest/80">
                      <Download className="h-3.5 w-3.5" />
                      {app.downloadCount.toLocaleString()} downloads
                    </span>
                  ) : (
                    <span className="font-medium text-forest/75">
                      {app.status === "COMING_SOON" ? "In Development" : "Open Source"}
                    </span>
                  )}
                  <span className="font-bold text-olive">View details →</span>
                </div>
              </GlassCard>
            </Link>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}
