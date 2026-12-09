import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { appSchema } from "@/lib/validations/schemas";
import { parseGitHubRepo } from "@/lib/github";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const parsed = appSchema.partial().safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const gh = parsed.data.githubRepoUrl
    ? parseGitHubRepo(parsed.data.githubRepoUrl)
    : undefined;

  const updateData: Record<string, unknown> = { ...parsed.data };
  if ("iconUrl" in parsed.data) updateData.iconUrl = parsed.data.iconUrl || null;
  if ("latestVersion" in parsed.data) updateData.latestVersion = parsed.data.latestVersion || null;
  if ("latestChangelog" in parsed.data)
    updateData.latestChangelog = parsed.data.latestChangelog || null;
  if ("minOsVersion" in parsed.data) updateData.minOsVersion = parsed.data.minOsVersion || null;
  if ("fileSizeLabel" in parsed.data) updateData.fileSizeLabel = parsed.data.fileSizeLabel || null;
  if ("githubRepoUrl" in parsed.data) updateData.githubRepoUrl = parsed.data.githubRepoUrl || null;
  if ("playStoreUrl" in parsed.data) updateData.playStoreUrl = parsed.data.playStoreUrl || null;
  if ("privacyPolicyUrl" in parsed.data)
    updateData.privacyPolicyUrl = parsed.data.privacyPolicyUrl || null;

  if (gh) {
    updateData.githubOwner = gh.owner;
    updateData.githubRepo = gh.repo;
  } else if (parsed.data.githubRepoUrl === "") {
    updateData.githubOwner = null;
    updateData.githubRepo = null;
  }

  if (parsed.data.status === "PUBLISHED") {
    updateData.publishedAt = new Date();
  }

  const app = await prisma.app.update({
    where: { id },
    data: updateData,
  });

  try {
    revalidatePath("/");
    revalidatePath("/apps");
    revalidatePath(`/apps/${app.slug}`);
  } catch {
    // ignore outside request cache context
  }

  return NextResponse.json({ app });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const deleted = await prisma.app.delete({ where: { id } });

  try {
    revalidatePath("/");
    revalidatePath("/apps");
    revalidatePath(`/apps/${deleted.slug}`);
  } catch {
    // ignore outside request cache context
  }

  return NextResponse.json({ ok: true });
}
