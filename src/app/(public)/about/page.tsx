import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Code2, Cpu, Mail, Monitor, Music2, ShieldCheck, Smartphone } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { ScrollReveal } from "@/components/motion/MotionPrimitives";
import { SimpleMarkdown } from "@/components/public/SimpleMarkdown";
import { getPageContent } from "@/lib/page-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent("about");
  return {
    title: page.title,
    description: page.subtitle || "About Sourabh Samaddar and Sourabh Labs.",
  };
}

interface ParsedSections {
  intro: string;
  sections: { heading: string; content: string }[];
}

function parseAboutBody(body: string): ParsedSections {
  const normalized = body.replace(/\r\n/g, "\n").trim();
  const parts = normalized.split(/\n(?=##\s+)/);
  const intro = parts[0]?.startsWith("## ") ? "" : (parts.shift() ?? "").trim();

  const sections = parts
    .map((part) => {
      const firstNewline = part.indexOf("\n");
      if (firstNewline === -1) {
        return { heading: part.replace(/^##\s+/, "").trim(), content: "" };
      }
      return {
        heading: part.slice(0, firstNewline).replace(/^##\s+/, "").trim(),
        content: part.slice(firstNewline + 1).trim(),
      };
    })
    .filter((s) => s.heading);

  return { intro, sections };
}

function parseBulletCards(content: string): { name: string; description: string }[] {
  return content
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("- "))
    .map((l) => {
      const raw = l.slice(2).trim();
      const boldMatch = raw.match(/^\*\*([^*]+?):?\*\*:?\s*(.*)$/);
      if (boldMatch) {
        return { name: boldMatch[1].replace(/:$/, "").trim(), description: boldMatch[2].trim() };
      }
      const colonIdx = raw.indexOf(":");
      if (colonIdx > 0 && colonIdx < 40) {
        return {
          name: raw.slice(0, colonIdx).trim(),
          description: raw.slice(colonIdx + 1).trim(),
        };
      }
      return { name: raw, description: "" };
    });
}

function getAppMeta(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("muse") || lower.includes("music")) {
    return { icon: Music2, tag: "Android" };
  }
  if (lower.includes("desktop") || lower.includes("suite") || lower.includes("windows")) {
    return { icon: Monitor, tag: "In Development · Windows 11" };
  }
  return { icon: Smartphone, tag: "Android" };
}

export default async function AboutPage() {
  const page = await getPageContent("about");
  const { intro, sections } = parseAboutBody(page.body);

  const buildSection = sections.find((s) => s.heading.toLowerCase() === "what i build");
  const stackSection = sections.find((s) => s.heading.toLowerCase() === "tech stack");
  const philosophySection = sections.find((s) => s.heading.toLowerCase() === "philosophy");
  const touchSection = sections.find((s) => s.heading.toLowerCase() === "get in touch");

  const extraSections = sections.filter(
    (s) =>
      ![buildSection, stackSection, philosophySection, touchSection].includes(s)
  );

  const builtApps = buildSection ? parseBulletCards(buildSection.content) : [];
  const stackItems = stackSection
    ? stackSection.content
        .split("\n")
        .map((l) => l.trim().replace(/^-\s+/, ""))
        .filter(Boolean)
    : [];

  return (
    <div className="space-y-8">
      <ScrollReveal>
        <section className="space-y-4">
          {page.subtitle && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-olive/12 px-3 py-1 text-xs font-bold uppercase tracking-wider text-olive">
              <ShieldCheck className="h-3.5 w-3.5" /> {page.subtitle}
            </span>
          )}
          <h1 className="font-display text-4xl font-bold text-forest">{page.title}</h1>
          {intro && (
            <div className="max-w-3xl">
              <SimpleMarkdown content={intro} />
            </div>
          )}
        </section>
      </ScrollReveal>

      {buildSection && builtApps.length > 0 && (
        <ScrollReveal delay={0.05}>
          <GlassCard className="p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2">
              <Cpu className="h-5 w-5 text-olive" />
              <h2 className="font-display text-2xl font-bold text-forest">
                {buildSection.heading}
              </h2>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {builtApps.map((item) => {
                const { icon: Icon, tag } = getAppMeta(item.name);
                return (
                  <div
                    key={item.name}
                    className="rounded-2xl border border-forest/12 bg-cream/60 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-olive/12 text-olive">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="rounded-full bg-forest/8 px-2.5 py-0.5 text-[11px] font-bold text-forest/75">
                        {tag}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-forest">{item.name}</h3>
                    {item.description && (
                      <p className="text-sm leading-relaxed text-forest/80">{item.description}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </ScrollReveal>
      )}

      {stackSection && stackItems.length > 0 && (
        <ScrollReveal delay={0.08}>
          <GlassCard className="p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2">
              <Code2 className="h-5 w-5 text-olive" />
              <h2 className="font-display text-2xl font-bold text-forest">
                {stackSection.heading}
              </h2>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {stackItems.map((tech) => (
                <span
                  key={tech}
                  className="glass-subtle rounded-full px-4 py-2 text-xs font-semibold text-forest"
                >
                  {tech}
                </span>
              ))}
            </div>
          </GlassCard>
        </ScrollReveal>
      )}

      {(philosophySection || touchSection) && (
        <div className="grid gap-6 md:grid-cols-2">
          {philosophySection && (
            <ScrollReveal delay={0.1}>
              <GlassCard className="h-full p-6 sm:p-8 space-y-3">
                <h2 className="font-display text-2xl font-bold text-forest">
                  {philosophySection.heading}
                </h2>
                <SimpleMarkdown content={philosophySection.content} />
                <div className="pt-2">
                  <Link
                    href="/roadmap"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-olive link-underline"
                  >
                    Explore the public roadmap <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </GlassCard>
            </ScrollReveal>
          )}

          {touchSection && (
            <ScrollReveal delay={0.12}>
              <GlassCard className="h-full p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2">
                  <Mail className="h-5 w-5 text-olive" />
                  <h2 className="font-display text-2xl font-bold text-forest">
                    {touchSection.heading}
                  </h2>
                </div>
                <SimpleMarkdown content={touchSection.content} />
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link href="/contact">
                    <GlassButton variant="primary" size="sm">
                      Contact Page <ArrowRight className="h-3.5 w-3.5" />
                    </GlassButton>
                  </Link>
                  <a
                    href="https://github.com/sourabh589"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <GlassButton variant="glass" size="sm">
                      GitHub Profile
                    </GlassButton>
                  </a>
                </div>
              </GlassCard>
            </ScrollReveal>
          )}
        </div>
      )}

      {extraSections.length > 0 && (
        <ScrollReveal delay={0.14}>
          <GlassCard className="p-6 sm:p-8 space-y-5">
            {extraSections.map((sec) => (
              <section key={sec.heading} className="space-y-2">
                <h2 className="font-display text-2xl font-bold text-forest">{sec.heading}</h2>
                <SimpleMarkdown content={sec.content} />
              </section>
            ))}
          </GlassCard>
        </ScrollReveal>
      )}
    </div>
  );
}
