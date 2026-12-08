import type { AppStatus, Platform } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { appSchema } from "@/lib/validations/schemas";
import { parseGitHubRepo } from "@/lib/github";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const platform = searchParams.get("platform");
  const status = searchParams.get("status");
  const includeDrafts =
    searchParams.get("admin") === "true" && Boolean(await requireAdmin());

  const apps = await prisma.app.findMany({
    where: {
      ...(platform && platform !== "ALL" ? { platform: platform as Platform } : {}),
      ...(status && status !== "ALL"
        ? { status: status as AppStatus }
        : includeDrafts
        ? {}
        : { status: { in: ["PUBLISHED", "COMING_SOON"] } }),
    },
    include: {
      versions: {
        where: includeDrafts ? {} : { isPublished: true },
        orderBy: { releasedAt: "desc" },
        take: 1,
      },
    },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { updatedAt: "desc" }],
  });

  return NextResponse.json({ apps });
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = appSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const gh = parsed.data.githubRepoUrl
    ? parseGitHubRepo(parsed.data.githubRepoUrl)
    : null;

  const app = await prisma.app.create({
    data: {
      ...parsed.data,
      iconUrl: parsed.data.iconUrl || null,
      githubRepoUrl: parsed.data.githubRepoUrl || null,
      playStoreUrl: parsed.data.playStoreUrl || null,
      privacyPolicyUrl: parsed.data.privacyPolicyUrl || null,
      githubOwner: gh?.owner ?? null,
      githubRepo: gh?.repo ?? null,
      publishedAt: parsed.data.status === "PUBLISHED" ? new Date() : null,
    },
  });

  return NextResponse.json({ app }, { status: 201 });
}

