import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { RoadmapTimeline } from "@/components/public/RoadmapTimeline";
import { ScrollReveal } from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "Roadmap",
  description: "Follow upcoming Android and Windows features and upvote what you want next.",
};

export const revalidate = 120;

export default async function RoadmapPage() {
  const items = await prisma.roadmapItem.findMany({
    include: { app: { select: { name: true } } },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  const formatted = items.map((i) => ({
    id: i.id,
    title: i.title,
    description: i.description,
    platform: i.platform,
    status: i.status,
    targetQuarter: i.targetQuarter,
    upvoteCount: i.upvoteCount,
    appName: i.app?.name ?? null,
  }));

  return (
    <div className="space-y-8">
      <ScrollReveal>
        <div>
          <h1 className="font-display text-4xl font-bold text-forest">Product Roadmap</h1>
          <p className="mt-2 text-forest/85">
            Transparent plans for Android updates and upcoming Windows desktop apps. Upvote features to help prioritize them.
          </p>
        </div>
      </ScrollReveal>
      <RoadmapTimeline initialItems={formatted} />
    </div>
  );
}
