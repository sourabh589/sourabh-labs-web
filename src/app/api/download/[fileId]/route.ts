import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createSignedDownloadUrl, isR2Configured } from "@/lib/storage";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
) {
  const { fileId } = await params;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
  const rl = await enforceRateLimit("download", ip);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many download requests. Try again shortly." },
      { status: 429 }
    );
  }

  const file = await prisma.appFile.findUnique({
    where: { id: fileId },
    include: { version: { include: { app: true } } },
  });

  if (
    !file ||
    !file.isPublic ||
    !file.version.isPublished ||
    file.version.app.status === "DRAFT"
  ) {
    return NextResponse.json({ error: "File not available" }, { status: 404 });
  }

  const requestedSource = new URL(req.url).searchParams.get("source");
  const wantGitHub = requestedSource === "github" && Boolean(file.githubDownloadUrl);
  const canUseStorage = isR2Configured() && Boolean(file.storageKey);

  let targetUrl: string;
  let resolvedSource: "STORAGE" | "GITHUB";

  if (wantGitHub && file.githubDownloadUrl) {
    targetUrl = file.githubDownloadUrl;
    resolvedSource = "GITHUB";
  } else if (canUseStorage) {
    targetUrl = await createSignedDownloadUrl(file.storageKey, file.fileName);
    resolvedSource = "STORAGE";
  } else if (file.githubDownloadUrl) {
    targetUrl = file.githubDownloadUrl;
    resolvedSource = "GITHUB";
  } else {
    return NextResponse.json(
      { error: "Download storage is temporarily unavailable." },
      { status: 503 }
    );
  }

  const country = req.headers.get("x-vercel-ip-country")?.slice(0, 2) ?? null;

  await prisma.$transaction([
    prisma.downloadEvent.create({
      data: {
        appId: file.version.appId,
        versionId: file.versionId,
        fileId: file.id,
        source: resolvedSource,
        country,
      },
    }),
    prisma.appFile.update({
      where: { id: file.id },
      data: { downloadCount: { increment: 1 } },
    }),
    prisma.app.update({
      where: { id: file.version.appId },
      data: { downloadCount: { increment: 1 } },
    }),
  ]);

  try {
    revalidatePath("/");
    revalidatePath("/apps");
    revalidatePath(`/apps/${file.version.app.slug}`);
  } catch {
    // Ignore when executed outside a Next.js request cache context (e.g., unit tests).
  }

  const response = NextResponse.redirect(targetUrl, { status: 302 });
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
  return response;
}
