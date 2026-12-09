import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdminOrRedirect } from "@/lib/auth";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";

export default async function AdminAppsPage() {
  await requireAdminOrRedirect();

  const apps = await prisma.app.findMany({ orderBy: { updatedAt: "desc" } });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold text-forest">Apps &amp; Releases</h1>
        <Link href="/admin/apps/new">
          <GlassButton variant="cta">
            <Plus className="h-4 w-4" /> New App
          </GlassButton>
        </Link>
      </div>

      <div className="space-y-3">
        {apps.map((app) => (
          <GlassCard key={app.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-forest">{app.name}</h2>
              <p className="text-xs font-medium text-forest/80">
                {app.platform} · {app.status} · {app.downloadCount} downloads
              </p>
            </div>
            <Link href={`/admin/apps/${app.id}`}>
              <GlassButton variant="glass" size="sm">Manage App &amp; Files →</GlassButton>
            </Link>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
