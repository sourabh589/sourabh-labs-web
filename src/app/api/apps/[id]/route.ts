import { NextRequest, NextResponse } from "next/server";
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

  const app = await prisma.app.update({
    where: { id },
    data: {
      ...parsed.data,
      ...(gh ? { githubOwner: gh.owner, githubRepo: gh.repo } : {}),
      ...(parsed.data.status === "PUBLISHED" ? { publishedAt: new Date() } : {}),
    },
  });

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
  await prisma.app.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
