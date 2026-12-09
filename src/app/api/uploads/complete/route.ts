import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { completeUploadSchema } from "@/lib/validations/schemas";
import { getObjectBuffer, validateReleaseUpload } from "@/lib/storage";
import { publishAssetToGitHubRelease } from "@/lib/github";

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = completeUploadSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const releaseCheck = validateReleaseUpload({
    fileName: data.fileName,
    mimeType: data.mimeType,
    sizeBytes: data.sizeBytes,
  });
  if (!releaseCheck.ok) {
    return NextResponse.json({ error: releaseCheck.error }, { status: 400 });
  }
  if (releaseCheck.fileType !== data.fileType) {
    return NextResponse.json(
      { error: `File extension does not match declared type ${data.fileType}.` },
      { status: 400 }
    );
  }
  if (!data.storageKey.startsWith("private/")) {
    return NextResponse.json({ error: "Invalid storage key." }, { status: 400 });
  }

  const app = await prisma.app.findUnique({ where: { id: data.appId } });
  if (!app) return NextResponse.json({ error: "App not found" }, { status: 404 });

  if (data.publishNow) {
    await prisma.appVersion.updateMany({
      where: { appId: app.id, isLatest: true },
      data: { isLatest: false },
    });
  }

  const version = await prisma.appVersion.upsert({
    where: {
      appId_versionName: { appId: app.id, versionName: data.versionName },
    },
    update: {
      releaseNotes: data.releaseNotes,
      versionCode: data.versionCode,
      isPublished: data.publishNow,
      isLatest: data.publishNow,
    },
    create: {
      appId: app.id,
      versionName: data.versionName,
      versionCode: data.versionCode,
      releaseNotes: data.releaseNotes,
      isPublished: data.publishNow,
      isLatest: data.publishNow,
    },
  });

  let githubResult: Awaited<ReturnType<typeof publishAssetToGitHubRelease>> | null =
    null;
  let githubError: string | null = null;

  if (data.syncToGitHub && app.githubOwner && app.githubRepo) {
    try {
      const fileBuffer = await getObjectBuffer(data.storageKey);
      githubResult = await publishAssetToGitHubRelease({
        owner: app.githubOwner,
        repo: app.githubRepo,
        versionName: data.versionName,
        releaseNotes: data.releaseNotes,
        fileName: data.fileName,
        mimeType: releaseCheck.normalizedMimeType,
        fileBuffer,
      });

      await prisma.appVersion.update({
        where: { id: version.id },
        data: {
          githubReleaseId: githubResult.releaseId,
          githubReleaseUrl: githubResult.releaseUrl,
          githubSyncError: null,
        },
      });
    } catch (err) {
      githubError =
        err instanceof Error
          ? err.message
          : "Failed to publish asset to GitHub Release.";
      await prisma.appVersion.update({
        where: { id: version.id },
        data: { githubSyncError: githubError },
      });
    }
  }

  const file = await prisma.appFile.create({
    data: {
      versionId: version.id,
      fileName: data.fileName,
      fileType: releaseCheck.fileType,
      mimeType: releaseCheck.normalizedMimeType,
      sizeBytes: BigInt(data.sizeBytes),
      sha256: data.sha256.toLowerCase(),
      storageKey: data.storageKey,
      isPublic: data.publishNow,
      githubAssetId: githubResult?.assetId ?? null,
      githubDownloadUrl: githubResult?.downloadUrl ?? null,
    },
  });

  return NextResponse.json(
    {
      fileId: file.id,
      versionId: version.id,
      githubSynced: Boolean(githubResult),
      githubError,
    },
    { status: 201 }
  );
}
