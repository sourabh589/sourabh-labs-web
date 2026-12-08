import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSignedDownloadUrl } from "@/lib/storage";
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

  if (!file || !file.isPublic || !file.version.isPublished) {
    return NextResponse.json({ error: "File not available" }, { status: 404 });
  }

  const requestedSource = new URL(req.url).searchParams.get("source");
  const useGitHub = requestedSource === "github" && Boolean(file.githubDownloadUrl);
  const country = req.headers.get("x-vercel-ip-country")?.slice(0, 2) ?? null;

  await prisma.$transaction([
    prisma.downloadEvent.create({
      data: {
        appId: file.version.appId,
        versionId: file.versionId,
        fileId: file.id,
        source: useGitHub ? "GITHUB" : "STORAGE",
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

  const targetUrl = useGitHub
    ? file.githubDownloadUrl!
    : await createSignedDownloadUrl(file.storageKey, file.fileName);

  return NextResponse.redirect(targetUrl, { status: 302 });
}
