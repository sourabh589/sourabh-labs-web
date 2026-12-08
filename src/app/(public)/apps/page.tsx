import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { resolveAppIcon } from "@/lib/local-assets";
import { AppsCatalog } from "@/components/public/AppsCatalog";
import { ScrollReveal } from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "Apps",
  description: "Explore Android and Windows applications built by Sourabh Labs.",
};

export const revalidate = 300;

export default async function AppsPage() {
  const apps = await prisma.app.findMany({
    where: { status: { in: ["PUBLISHED", "COMING_SOON"] } },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      shortDescription: true,
      platform: true,
      status: true,
      downloadCount: true,
      tags: true,
      iconUrl: true,
    },
  });

  const enriched = apps.map((a) => ({
    ...a,
    resolvedIconUrl: resolveAppIcon(a.slug, a.iconUrl),
  }));

  return (
    <div className="space-y-8">
      <ScrollReveal>
        <div>
          <h1 className="font-display text-4xl font-bold text-forest">Apps</h1>
          <p className="mt-2 text-forest/85">
            Every released Android app and upcoming Windows utility from Sourabh Labs.
          </p>
        </div>
      </ScrollReveal>
      <AppsCatalog apps={enriched} />
    </div>
  );
}
