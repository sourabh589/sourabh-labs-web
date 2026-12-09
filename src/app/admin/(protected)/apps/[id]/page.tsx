import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminOrRedirect } from "@/lib/auth";
import { formatFileSize, parseAppPermissions } from "@/lib/app-permissions";
import { AppForm } from "@/components/admin/AppForm";
import { ScreenshotManager } from "@/components/admin/ScreenshotManager";
import { FileUploader } from "@/components/admin/FileUploader";

export default async function EditAppPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminOrRedirect();

  const { id } = await params;
  const app = await prisma.app.findUnique({
    where: { id },
    include: {
      screenshots: { orderBy: { sortOrder: "asc" } },
      versions: {
        orderBy: { releasedAt: "desc" },
        take: 1,
        include: { files: { take: 1 } },
      },
    },
  });
  if (!app) notFound();

  const latestVer = app.versions[0];
  const latestFile = latestVer?.files[0];

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-bold text-forest">Manage {app.name}</h1>
      <AppForm
        initial={{
          id: app.id,
          name: app.name,
          slug: app.slug,
          iconUrl: app.iconUrl,
          shortDescription: app.shortDescription,
          fullDescription: app.fullDescription,
          platform: app.platform,
          status: app.status,
          githubRepoUrl: app.githubRepoUrl,
          playStoreUrl: app.playStoreUrl,
          privacyPolicyUrl: app.privacyPolicyUrl,
          latestVersion: app.latestVersion ?? latestVer?.versionName ?? "",
          latestChangelog: app.latestChangelog ?? latestVer?.releaseNotes ?? "",
          minOsVersion: app.minOsVersion ?? "",
          fileSizeLabel:
            app.fileSizeLabel ?? (latestFile ? formatFileSize(latestFile.sizeBytes) : ""),
          permissions: parseAppPermissions(app.permissions),
          featured: app.featured,
          tags: app.tags,
          features: app.features,
        }}
      />
      <ScreenshotManager
        appId={app.id}
        appName={app.name}
        initialScreenshots={app.screenshots}
      />
      <FileUploader appId={app.id} appSlug={app.slug} />
    </div>
  );
}
