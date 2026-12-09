import Link from "next/link";
import { Monitor, Plus, Smartphone } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdminOrRedirect } from "@/lib/auth";
import { resolveAppIcon } from "@/lib/local-assets";
import {
  getAppStatusBadgeClass,
  getAppStatusLabel,
  getPlatformLabel,
} from "@/lib/app-status";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";

export default async function AdminAppsPage() {
  await requireAdminOrRedirect();

  const apps = await prisma.app.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      versions: {
        orderBy: { releasedAt: "desc" },
        take: 1,
        select: { versionName: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold text-forest">Apps &amp; Releases</h1>
        <Link href="/admin/apps/new">
          <GlassButton variant="cta">
            <Plus className="h-4 w-4" /> New App
          </GlassButton>
        </Link>
      </div>

      <div className="space-y-3">
        {apps.map((app) => {
          const iconUrl = resolveAppIcon(app.slug, app.iconUrl);
          const version = app.latestVersion || app.versions[0]?.versionName || null;
          const updatedLabel = app.updatedAt.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          });

          return (
            <GlassCard
              key={app.id}
              className="p-4 sm:p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                {iconUrl ? (
                  <img
                    src={iconUrl}
                    alt={`${app.name} icon`}
                    width={48}
                    height={48}
                    className="h-12 w-12 shrink-0 rounded-2xl border border-forest/15 object-cover shadow-sm"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-olive/20 bg-olive/15 text-olive">
                    {app.platform === "WINDOWS" ? (
                      <Monitor className="h-5 w-5" />
                    ) : (
                      <Smartphone className="h-5 w-5" />
                    )}
                  </div>
                )}

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-forest truncate">
                      {app.name}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${getAppStatusBadgeClass(
                        app.status
                      )}`}
                    >
                      {getAppStatusLabel(app.status)}
                    </span>
                    {version && (
                      <span className="rounded-full border border-forest/20 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-forest">
                        v{version}
                      </span>
                    )}
                  </div>

                  <p className="text-xs font-medium text-forest/75">
                    {getPlatformLabel(app.platform)} · Updated {updatedLabel} ·{" "}
                    {app.downloadCount.toLocaleString()} downloads
                  </p>
                </div>
              </div>

              <Link href={`/admin/apps/${app.id}`} className="shrink-0">
                <GlassButton variant="glass" size="sm" className="w-full sm:w-auto">
                  Manage App &amp; Files →
                </GlassButton>
              </Link>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
