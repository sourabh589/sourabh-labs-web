import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fetchRepoStats } from "@/lib/github";

export async function POST() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apps = await prisma.app.findMany({
    where: { githubOwner: { not: null }, githubRepo: { not: null } },
  });

  const results: { slug: string; ok: boolean; error?: string }[] = [];

  for (const app of apps) {
    try {
      const stats = await fetchRepoStats(app.githubOwner!, app.githubRepo!);
      await prisma.app.update({
        where: { id: app.id },
        data: {
          githubStars: stats.stars,
          githubForks: stats.forks,
          githubLatestTag: stats.latestTag,
          githubSyncedAt: new Date(),
        },
      });
      results.push({ slug: app.slug, ok: true });
    } catch (err) {
      results.push({
        slug: app.slug,
        ok: false,
        error: err instanceof Error ? err.message : "Sync failed",
      });
    }
  }

  return NextResponse.json({ results });
}
