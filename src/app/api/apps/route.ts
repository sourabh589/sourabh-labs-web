import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import type { AppStatus, Platform } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { appSchema } from "@/lib/validations/schemas";
import { parseGitHubRepo } from "@/lib/github";

const VALID_PLATFORMS = new Set<Platform>(["ANDROID", "WINDOWS", "CROSS_PLATFORM"]);
const VALID_STATUSES = new Set<AppStatus>(["DRAFT", "PUBLISHED", "COMING_SOON", "ARCHIVED"]);

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const platformParam = searchParams.get("platform");
  const statusParam = searchParams.get("status");
  const includeDrafts =
    searchParams.get("admin") === "true" && Boolean(await requireAdmin());

  const platform =
    platformParam && VALID_PLATFORMS.has(platformParam as Platform)
      ? (platformParam as Platform)
      : undefined;
  const status =
    statusParam && VALID_STATUSES.has(statusParam as AppStatus)
      ? (statusParam as AppStatus)
      : undefined;

  const apps = await prisma.app.findMany({
    where: {
      ...(platform ? { platform } : {}),
      ...(status
        ? { status }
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
      latestVersion: parsed.data.latestVersion || null,
      latestChangelog: parsed.data.latestChangelog || null,
      minOsVersion: parsed.data.minOsVersion || null,
      fileSizeLabel: parsed.data.fileSizeLabel || null,
      permissions: parsed.data.permissions,
      githubRepoUrl: parsed.data.githubRepoUrl || null,
      playStoreUrl: parsed.data.playStoreUrl || null,
      privacyPolicyUrl: parsed.data.privacyPolicyUrl || null,
      githubOwner: gh?.owner ?? null,
      githubRepo: gh?.repo ?? null,
      publishedAt: parsed.data.status === "PUBLISHED" ? new Date() : null,
    },
  });

  try {
    revalidatePath("/");
    revalidatePath("/apps");
    revalidatePath(`/apps/${app.slug}`);
  } catch {
    // ignore outside request cache context
  }

  return NextResponse.json({ app }, { status: 201 });
}
