import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createVoterHash } from "@/lib/crypto";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
  const ua = req.headers.get("user-agent") || "ua";

  if (!(await enforceRateLimit("vote", ip)).ok) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const voterHash = createVoterHash(ip, ua);
  const existing = await prisma.roadmapVote.findUnique({
    where: { roadmapItemId_voterHash: { roadmapItemId: id, voterHash } },
  });

  if (existing) {
    return NextResponse.json({ alreadyVoted: true }, { status: 200 });
  }

  const [, updated] = await prisma.$transaction([
    prisma.roadmapVote.create({ data: { roadmapItemId: id, voterHash } }),
    prisma.roadmapItem.update({
      where: { id },
      data: { upvoteCount: { increment: 1 } },
    }),
  ]);

  return NextResponse.json({
    upvoteCount: updated.upvoteCount,
    alreadyVoted: false,
  });
}
