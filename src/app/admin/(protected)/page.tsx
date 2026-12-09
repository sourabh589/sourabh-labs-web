import { prisma } from "@/lib/prisma";
import { requireAdminOrRedirect } from "@/lib/auth";
import { GlassCard } from "@/components/glass/GlassCard";
import { DownloadsChart } from "@/components/admin/DownloadsChart";

export default async function AdminDashboardPage() {
  await requireAdminOrRedirect();

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [totalApps, downloadAgg, unreadMessages, recentMessages, recentEvents] =
    await Promise.all([
      prisma.app.count(),
      prisma.app.aggregate({ _sum: { downloadCount: true } }),
      prisma.message.count({ where: { isRead: false } }),
      prisma.message.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
      prisma.downloadEvent.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        select: { createdAt: true },
      }),
    ]);

  const dailyMap = new Map<string, number>();
  for (const ev of recentEvents) {
    const day = ev.createdAt.toISOString().slice(0, 10);
    dailyMap.set(day, (dailyMap.get(day) ?? 0) + 1);
  }
  const chartData = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, downloads]) => ({ date, downloads }));

  const stats = [
    { label: "Total Apps", value: totalApps },
    { label: "Total Downloads", value: downloadAgg._sum.downloadCount ?? 0 },
    { label: "Unread Messages", value: unreadMessages },
  ];

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold text-forest">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <GlassCard key={s.label} className="p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-forest/75">
              {s.label}
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-olive">
              {s.value.toLocaleString()}
            </p>
          </GlassCard>
        ))}
      </div>

      <GlassCard className="p-6">
        <h2 className="mb-4 font-display text-xl font-bold text-forest">
          Downloads (Last 30 Days)
        </h2>
        <DownloadsChart data={chartData} />
      </GlassCard>

      <GlassCard className="p-6">
        <h2 className="mb-4 font-display text-xl font-bold text-forest">Recent Messages</h2>
        <div className="divide-y divide-forest/15">
          {recentMessages.length === 0 ? (
            <p className="py-4 text-sm text-forest/80">No messages yet.</p>
          ) : (
            recentMessages.map((m) => (
              <div key={m.id} className="flex items-center justify-between py-3 gap-4">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-sm text-forest">{m.subject}</p>
                  <p className="truncate text-xs text-forest/75">
                    {m.name} ({m.email})
                  </p>
                </div>
                {!m.isRead && (
                  <span className="rounded-full bg-burnt px-2.5 py-0.5 text-[11px] font-semibold text-cream">
                    New
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      </GlassCard>
    </div>
  );
}
