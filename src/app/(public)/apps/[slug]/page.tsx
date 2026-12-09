import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Download,
  GitFork,
  Github,
  Monitor,
  Shield,
  ShieldCheck,
  Smartphone,
  Star,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { resolveAppIcon, resolveLocalScreenshots } from "@/lib/local-assets";
import { formatFileSize, parseAppPermissions } from "@/lib/app-permissions";
import {
  getAppStatusBadgeClass,
  getAppStatusLabel,
  getPlatformLabel,
} from "@/lib/app-status";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { ScreenshotCarousel } from "@/components/public/ScreenshotCarousel";
import { ScrollReveal } from "@/components/motion/MotionPrimitives";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const app = await prisma.app.findUnique({ where: { slug } });
  if (!app) return { title: "App Not Found" };
  return { title: app.name, description: app.shortDescription };
}

export default async function AppDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const app = await prisma.app.findUnique({
    where: { slug },
    include: {
      screenshots: { orderBy: { sortOrder: "asc" } },
      versions: {
        where: { isPublished: true },
        orderBy: { releasedAt: "desc" },
        include: { files: { where: { isPublic: true } } },
      },
    },
  });

  if (!app || app.status === "DRAFT") notFound();

  const latestVersion = app.versions[0];
  const latestFile = latestVersion?.files[0];
  const displayVersion = latestVersion?.versionName || app.latestVersion || null;
  const displayFileSize =
    (latestFile ? formatFileSize(latestFile.sizeBytes) : "") || app.fileSizeLabel || null;
  const downloadMeta = [
    displayVersion ? `v${displayVersion}` : null,
    displayFileSize,
  ]
    .filter(Boolean)
    .join(" · ");
  const permissions = parseAppPermissions(app.permissions);
  const iconUrl = resolveAppIcon(app.slug, app.iconUrl);
  const localShots = resolveLocalScreenshots(app.slug, app.name);
  const allScreenshots =
    app.screenshots.length > 0 ? app.screenshots : localShots;
  const isReleased = app.status === "PUBLISHED";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: app.name,
    operatingSystem:
      app.minOsVersion || (app.platform === "ANDROID" ? "Android" : "Windows"),
    applicationCategory: "UtilitiesApplication",
    softwareVersion: isReleased ? displayVersion ?? "1.0.0" : "Upcoming",
    author: { "@type": "Person", name: "Sourabh Samaddar" },
  };

  return (
    <article className="space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <ScrollReveal>
        <GlassCard strength="strong" className="p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-full bg-olive px-3 py-1 text-cream">
                  {getPlatformLabel(app.platform)}
                </span>
                <span
                  className={`rounded-full px-3 py-1 font-bold ${getAppStatusBadgeClass(
                    app.status
                  )}`}
                >
                  {getAppStatusLabel(app.status)}
                </span>
                {isReleased && displayVersion && (
                  <span className="rounded-full border border-forest/20 px-3 py-1 font-mono text-forest">
                    v{displayVersion}
                  </span>
                )}
                {app.minOsVersion && (
                  <span className="rounded-full border border-olive/25 bg-olive/10 px-3 py-1 text-forest">
                    {app.minOsVersion}
                  </span>
                )}
                {displayFileSize && (
                  <span className="rounded-full border border-forest/15 px-3 py-1 font-mono text-forest/85">
                    {displayFileSize}
                  </span>
                )}
                {app.downloadCount > 0 && (
                  <span className="text-forest/80">
                    {app.downloadCount.toLocaleString()} downloads
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4">
                {iconUrl ? (
                  <img
                    src={iconUrl}
                    alt={`${app.name} icon`}
                    width={56}
                    height={56}
                    className="h-14 w-14 rounded-2xl object-cover border border-forest/15 shadow-sm shrink-0"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-olive/15 text-olive border border-olive/20">
                    {app.platform === "WINDOWS" ? (
                      <Monitor className="h-6 w-6" />
                    ) : (
                      <Smartphone className="h-6 w-6" />
                    )}
                  </div>
                )}
                <h1 className="font-display text-3xl font-bold text-forest sm:text-4xl">
                  {app.name}
                </h1>
              </div>

              <p className="max-w-2xl text-forest/85">{app.shortDescription}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              {isReleased && latestFile ? (
                <>
                  <a href={`/api/download/${latestFile.id}?source=storage`}>
                    <GlassButton variant="cta" size="lg" className="flex-col items-start sm:flex-row sm:items-center gap-1.5 sm:gap-2.5">
                      <span className="inline-flex items-center gap-2">
                        <Download className="h-4 w-4 shrink-0" />
                        <span>Download {latestFile.fileType}</span>
                      </span>
                      {downloadMeta && (
                        <span className="rounded-full bg-cream/20 px-2.5 py-0.5 font-mono text-xs font-semibold text-cream">
                          {downloadMeta}
                        </span>
                      )}
                    </GlassButton>
                  </a>
                  {latestFile.githubDownloadUrl && (
                    <a href={`/api/download/${latestFile.id}?source=github`}>
                      <GlassButton variant="glass" size="lg">
                        <Github className="h-4 w-4" /> GitHub Release
                      </GlassButton>
                    </a>
                  )}
                </>
              ) : isReleased && app.githubRepoUrl ? (
                <a
                  href={`${app.githubRepoUrl.replace(/\/$/, "")}/releases/latest`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <GlassButton variant="cta" size="lg" className="flex-col items-start sm:flex-row sm:items-center gap-1.5 sm:gap-2.5">
                    <span className="inline-flex items-center gap-2">
                      <Download className="h-4 w-4 shrink-0" />
                      <span>Download</span>
                    </span>
                    {downloadMeta && (
                      <span className="rounded-full bg-cream/20 px-2.5 py-0.5 font-mono text-xs font-semibold text-cream">
                        {downloadMeta}
                      </span>
                    )}
                  </GlassButton>
                </a>
              ) : (
                <span className="glass-subtle rounded-2xl px-4 py-3 text-sm font-semibold text-forest">
                  Coming Soon — Follow the Roadmap
                </span>
              )}
            </div>
          </div>

          {latestFile && (
            <p className="mt-5 font-mono text-[11px] break-all text-forest/75">
              SHA-256 ({latestFile.fileName}): {latestFile.sha256}
            </p>
          )}
        </GlassCard>
      </ScrollReveal>

      {allScreenshots.length > 0 && (
        <ScrollReveal>
          <ScreenshotCarousel screenshots={allScreenshots} />
        </ScrollReveal>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <ScrollReveal>
          <GlassCard className="p-6 space-y-5">
            <h2 className="font-display text-2xl font-bold text-forest">About {app.name}</h2>
            <p className="whitespace-pre-line leading-relaxed text-forest/90">
              {app.fullDescription}
            </p>
            {app.features.length > 0 && (
              <div>
                <h3 className="mb-3 font-display text-lg font-bold text-forest">Key Features</h3>
                <ul className="grid gap-2 sm:grid-cols-2 text-sm text-forest/90">
                  {app.features.map((f) => (
                    <li key={f} className="rounded-xl bg-forest/8 px-3.5 py-2 font-medium">
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </GlassCard>
        </ScrollReveal>

        <div className="space-y-5">
          {(displayVersion || app.minOsVersion || displayFileSize) && (
            <ScrollReveal delay={0.04}>
              <GlassCard className="p-6 space-y-3">
                <h3 className="font-display text-lg font-bold text-forest">App Info</h3>
                <dl className="space-y-2 text-sm">
                  {displayVersion && (
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-forest/75">Version</dt>
                      <dd className="font-mono font-semibold text-forest">v{displayVersion}</dd>
                    </div>
                  )}
                  {app.minOsVersion && (
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-forest/75">Minimum OS</dt>
                      <dd className="font-semibold text-forest">{app.minOsVersion}</dd>
                    </div>
                  )}
                  {displayFileSize && (
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-forest/75">File Size</dt>
                      <dd className="font-mono font-semibold text-forest">{displayFileSize}</dd>
                    </div>
                  )}
                </dl>
              </GlassCard>
            </ScrollReveal>
          )}

          {app.githubRepoUrl && (
            <ScrollReveal delay={0.08}>
              <GlassCard className="p-6 space-y-3">
                <h3 className="font-display text-lg font-bold text-forest flex items-center gap-2">
                  <Github className="h-5 w-5" /> Source Code
                </h3>
                {(app.githubStars > 0 || app.githubForks > 0) && (
                  <div className="flex gap-4 text-sm font-semibold text-forest">
                    {app.githubStars > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <Star className="h-4 w-4 text-burnt" /> {app.githubStars} stars
                      </span>
                    )}
                    {app.githubForks > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <GitFork className="h-4 w-4 text-olive" /> {app.githubForks} forks
                      </span>
                    )}
                  </div>
                )}
                <a
                  href={app.githubRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-sm font-bold text-olive link-underline"
                >
                  Open GitHub Repository →
                </a>
              </GlassCard>
            </ScrollReveal>
          )}

          {app.privacyPolicyUrl && (
            <ScrollReveal delay={0.12}>
              <GlassCard className="p-5 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-forest">
                  <Shield className="h-4 w-4 text-olive" /> Privacy Policy
                </span>
                <a
                  href={app.privacyPolicyUrl}
                  className="text-xs font-bold text-olive link-underline"
                >
                  Read →
                </a>
              </GlassCard>
            </ScrollReveal>
          )}
        </div>
      </div>

      {permissions.length > 0 && (
        <ScrollReveal>
          <GlassCard className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-forest">
                <ShieldCheck className="h-6 w-6 text-olive" />
                Permissions
              </h2>
              <span className="text-xs font-semibold text-forest/75">
                {permissions.length} permission{permissions.length === 1 ? "" : "s"} declared
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {permissions.map((perm) => (
                <div
                  key={perm.name}
                  className="rounded-2xl border border-forest/15 bg-cream/60 p-4 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-forest break-all">
                      {perm.name}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        perm.required
                          ? "bg-burnt/15 text-burnt-700"
                          : "bg-olive/15 text-olive"
                      }`}
                    >
                      {perm.required ? "Required" : "Optional"}
                    </span>
                  </div>
                  {perm.reason && (
                    <p className="text-sm leading-relaxed text-forest/85">{perm.reason}</p>
                  )}
                </div>
              ))}
            </div>
          </GlassCard>
        </ScrollReveal>
      )}

      {isReleased && (
        <ScrollReveal>
          <GlassCard className="p-6 space-y-5">
            <h2 className="font-display text-2xl font-bold text-forest">
              Release Notes &amp; Version History
            </h2>
            {app.versions.length === 0 ? (
              app.latestChangelog ? (
                <div className="rounded-2xl border border-forest/15 p-4 space-y-2">
                  {displayVersion && (
                    <span className="font-mono text-sm font-bold text-forest">
                      v{displayVersion}
                    </span>
                  )}
                  <p className="whitespace-pre-line text-sm text-forest/85">
                    {app.latestChangelog}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-forest/80">No published release notes yet.</p>
              )
            ) : (
              <div className="space-y-4">
                {app.versions.map((ver) => (
                  <div
                    key={ver.id}
                    className="rounded-2xl border border-forest/15 p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-forest">
                        v{ver.versionName}
                      </span>
                      <span className="text-xs font-medium text-forest/75">
                        {ver.releasedAt.toLocaleDateString()}
                      </span>
                    </div>
                    <p className="whitespace-pre-line text-sm text-forest/85">
                      {ver.releaseNotes}
                    </p>
                    {ver.files.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {ver.files.map((f) => {
                          const sizeLabel = formatFileSize(f.sizeBytes);
                          return (
                            <a
                              key={f.id}
                              href={`/api/download/${f.id}?source=storage`}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-olive/15 px-3 py-1.5 text-xs font-bold text-olive"
                            >
                              <Download className="h-3.5 w-3.5" /> {f.fileName}
                              {sizeLabel ? ` · ${sizeLabel}` : ""}
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </ScrollReveal>
      )}
    </article>
  );
}
