import Link from "next/link";
import { ArrowRight, Download, Github, Monitor, Smartphone, Sparkles, Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { resolveAppIcon, resolveProfilePhoto } from "@/lib/local-assets";
import { getAppStatusBadgeClass, getAppStatusLabel, getPlatformLabel } from "@/lib/app-status";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import {
  CountUp,
  HeroParallax,
  ScrollReveal,
  WordReveal,
} from "@/components/motion/MotionPrimitives";

export const revalidate = 300;

export default async function HomePage() {
  const [featuredApps, statsAgg, releasedApps, upcomingApps, siteSettings] =
    await Promise.all([
      prisma.app.findMany({
        where: { featured: true, status: { in: ["PUBLISHED", "COMING_SOON"] } },
        orderBy: { sortOrder: "asc" },
        take: 3,
      }),
      prisma.app.aggregate({
        where: { status: "PUBLISHED" },
        _sum: { downloadCount: true, githubStars: true },
      }),
      prisma.app.count({ where: { status: "PUBLISHED" } }),
      prisma.app.count({ where: { status: "COMING_SOON" } }),
      prisma.siteSetting.findUnique({ where: { id: "default" } }),
    ]);

  const totalDownloads = statsAgg._sum.downloadCount ?? 0;
  const totalStars = statsAgg._sum.githubStars ?? 0;
  const profilePhoto = resolveProfilePhoto(siteSettings?.avatarUrl);

  const visibleStats = [
    { label: "Apps Released", value: releasedApps, suffix: "" },
    ...(upcomingApps > 0 ? [{ label: "In Development", value: upcomingApps, suffix: "" }] : []),
    ...(totalDownloads > 0
      ? [{ label: "Total Downloads", value: totalDownloads, suffix: "+" }]
      : []),
    ...(totalStars > 0 ? [{ label: "GitHub Stars", value: totalStars, suffix: "" }] : []),
  ];

  return (
    <div className="space-y-16 sm:space-y-20">
      <HeroParallax>
        <section className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-10">
          <div className="space-y-6">
            <div className="glass-subtle inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold text-olive">
              <Sparkles className="h-3.5 w-3.5" />
              Sourabh Labs · Android &amp; Windows Software
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.1] text-forest sm:text-5xl lg:text-6xl">
              <WordReveal text="Apps, built with care." />
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-forest/85 sm:text-lg">
              Hi, I&apos;m <strong>Sourabh Samaddar</strong>. I design and build fast,
              offline-friendly Android apps and upcoming Windows desktop utilities—openly
              developed, transparently versioned, and free from bloat.
            </p>

            <div className="flex flex-wrap gap-3.5">
              <Link href="/apps">
                <GlassButton variant="cta" size="lg">
                  View Apps <ArrowRight className="h-4 w-4" />
                </GlassButton>
              </Link>
              <a
                href={siteSettings?.githubOrgUrl || "https://github.com/sourabh589"}
                target="_blank"
                rel="noopener noreferrer"
              >
                <GlassButton variant="glass" size="lg">
                  <Github className="h-4 w-4" /> GitHub
                </GlassButton>
              </a>
            </div>
          </div>

          <ScrollReveal delay={0.12}>
            <GlassCard interactive strength="strong" className="p-6 text-center">
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt="Sourabh Samaddar"
                  width={176}
                  height={176}
                  className="mx-auto h-40 w-40 sm:h-44 sm:w-44 rounded-full object-cover border-2 border-olive/35 shadow-md"
                />
              ) : (
                <div className="mx-auto flex h-40 w-40 sm:h-44 sm:w-44 items-center justify-center rounded-full border-2 border-olive/30 bg-gradient-to-br from-olive/25 via-sand/30 to-burnt/25 font-display text-5xl font-bold text-forest">
                  SS
                </div>
              )}
              <p className="mt-4 font-display text-xl font-bold text-forest">
                Sourabh Samaddar
              </p>
              <p className="text-sm font-medium text-forest/80">Founder, Sourabh Labs</p>
            </GlassCard>
          </ScrollReveal>
        </section>
      </HeroParallax>

      <ScrollReveal>
        <section
          className={`grid gap-4 ${
            visibleStats.length === 2
              ? "sm:grid-cols-2"
              : visibleStats.length >= 3
              ? "sm:grid-cols-3"
              : "sm:grid-cols-1"
          }`}
        >
          {visibleStats.map((stat, idx) => (
            <ScrollReveal key={stat.label} delay={idx * 0.08}>
              <GlassCard className="p-6 text-center">
                <p className="font-display text-4xl font-bold text-olive">
                  <CountUp value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-1 text-sm font-semibold text-forest/85">{stat.label}</p>
              </GlassCard>
            </ScrollReveal>
          ))}
        </section>
      </ScrollReveal>

      <section className="space-y-6">
        <ScrollReveal>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold text-forest">Featured Apps</h2>
              <p className="mt-1 text-sm text-forest/80">
                Latest releases and upcoming tools from the lab.
              </p>
            </div>
            <Link href="/apps" className="text-sm font-bold text-olive link-underline shrink-0">
              Explore all →
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid gap-6 md:grid-cols-3">
          {featuredApps.map((app, i) => {
            const iconUrl = resolveAppIcon(app.slug, app.iconUrl);
            return (
              <ScrollReveal key={app.id} delay={i * 0.09} className="h-full">
                <Link href={`/apps/${app.slug}`} className="block h-full">
                  <GlassCard interactive className="flex h-full flex-col p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-olive px-3 py-1 text-xs font-semibold text-cream">
                        {getPlatformLabel(app.platform)}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${getAppStatusBadgeClass(app.status)}`}>
                        {getAppStatusLabel(app.status)}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-3">
                      {iconUrl ? (
                        <img
                          src={iconUrl}
                          alt={`${app.name} icon`}
                          width={44}
                          height={44}
                          className="h-11 w-11 rounded-2xl object-cover border border-forest/15 shadow-sm shrink-0"
                        />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-olive/15 text-olive border border-olive/20">
                          {app.platform === "WINDOWS" ? (
                            <Monitor className="h-5 w-5" />
                          ) : (
                            <Smartphone className="h-5 w-5" />
                          )}
                        </div>
                      )}
                      <h3 className="font-display text-xl font-bold text-forest">{app.name}</h3>
                    </div>

                    <p className="mt-3 flex-1 text-sm leading-relaxed text-forest/85">
                      {app.shortDescription}
                    </p>

                    {(app.downloadCount > 0 || app.githubStars > 0) && (
                      <div className="mt-5 flex items-center justify-between border-t border-forest/12 pt-3 text-xs font-semibold text-forest/80">
                        {app.downloadCount > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <Download className="h-3.5 w-3.5" />{" "}
                            {app.downloadCount.toLocaleString()}
                          </span>
                        )}
                        {app.githubStars > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3.5 w-3.5" /> {app.githubStars}
                          </span>
                        )}
                      </div>
                    )}
                  </GlassCard>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}
