import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://sourabhlabs.dev";
  let apps: { slug: string; updatedAt: Date }[] = [];
  try {
    apps = await prisma.app.findMany({
      where: { status: { in: ["PUBLISHED", "COMING_SOON"] } },
      select: { slug: true, updatedAt: true },
    });
  } catch {
    apps = [];
  }

  const staticRoutes = ["", "/apps", "/roadmap", "/about", "/contact", "/privacy", "/terms"].map(
    (path) => ({ url: `${base}${path}`, lastModified: new Date() })
  );

  const appRoutes = apps.map((a) => ({
    url: `${base}/apps/${a.slug}`,
    lastModified: a.updatedAt,
  }));

  return [...staticRoutes, ...appRoutes];
}
