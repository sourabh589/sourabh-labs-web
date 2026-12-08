import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { roadmapSchema } from "@/lib/validations/schemas";

export async function GET() {
  const items = await prisma.roadmapItem.findMany({
    include: { app: { select: { name: true, slug: true } } },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const parsed = roadmapSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const item = await prisma.roadmapItem.create({
    data: {
      ...parsed.data,
      appId: parsed.data.appId || null,
      targetQuarter: parsed.data.targetQuarter || null,
    },
  });
  return NextResponse.json({ item }, { status: 201 });
}
