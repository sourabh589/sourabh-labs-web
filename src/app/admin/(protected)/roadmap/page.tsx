import { prisma } from "@/lib/prisma";
import { requireAdminOrRedirect } from "@/lib/auth";
import { RoadmapManager } from "@/components/admin/RoadmapManager";

export default async function AdminRoadmapPage() {
  await requireAdminOrRedirect();

  const items = await prisma.roadmapItem.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold">Roadmap Manager</h1>
      <RoadmapManager initialItems={items} />
    </div>
  );
}
