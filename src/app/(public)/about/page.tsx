import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Code2, Cpu, Mail, Monitor, Music2, ShieldCheck, Smartphone } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { ScrollReveal } from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Sourabh Samaddar and Sourabh Labs — fast, respectful, offline-capable software for Android and Windows.",
};

const appsBuilt = [
  {
    name: "MUSE Music",
    tag: "Android",
    icon: Music2,
    description:
      "An offline-first Android music player built with Kotlin and Jetpack Compose, with synced lyrics, live Indian radio and customizable themes.",
  },
  {
    name: "Sourabh PC Remote",
    tag: "Android",
    icon: Smartphone,
    description:
      "An Android app that controls your Windows PC over local Wi-Fi, with screen mirroring, media controls and file transfer.",
  },
  {
    name: "PC Remote Desktop Suite",
    tag: "In Development · Windows 11",
    icon: Monitor,
    description: "A native Windows 11 companion app, currently in development.",
  },
];

const stack = [
  "Kotlin & Jetpack Compose",
  "Android Media3 & Room",
  "Python & FastAPI",
  "TypeScript & Next.js",
  "PostgreSQL & Prisma",
  "Tailwind CSS & Framer Motion",
  "Windows 11 desktop tools",
  "Cloudflare R2 & GitHub Actions",
];

export default function AboutPage() {
  return (
    <div className="space-y-8">
      <ScrollReveal>
        <section className="space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-olive/12 px-3 py-1 text-xs font-bold uppercase tracking-wider text-olive">
            <ShieldCheck className="h-3.5 w-3.5" /> About Sourabh Labs
          </span>
          <h1 className="font-display text-4xl font-bold text-forest">About Sourabh Labs</h1>
          <div className="max-w-3xl space-y-3 text-base leading-relaxed text-forest/85">
            <p>
              I&apos;m <strong>Sourabh Samaddar</strong>, an independent developer building fast,
              respectful, offline-capable software for Android and Windows. Sourabh Labs is where I
              publish my apps, share my progress openly, and learn in public.
            </p>
            <p>
              Every app here follows the same principles: open source code, transparent changelogs,
              verifiable checksums for downloads, and no unnecessary background tracking. If
              something collects data, I tell you exactly what and why.
            </p>
          </div>
        </section>
      </ScrollReveal>

      <ScrollReveal delay={0.05}>
        <GlassCard className="p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-olive" />
            <h2 className="font-display text-2xl font-bold text-forest">What I build</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {appsBuilt.map((item) => {
              const Icon = item.icon;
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
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-forest">{item.name}</h3>
                  <p className="text-sm leading-relaxed text-forest/80">{item.description}</p>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </ScrollReveal>

      <ScrollReveal delay={0.08}>
        <GlassCard className="p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-olive" />
            <h2 className="font-display text-2xl font-bold text-forest">Tech stack</h2>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {stack.map((tech) => (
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

      <div className="grid gap-6 md:grid-cols-2">
        <ScrollReveal delay={0.1}>
          <GlassCard className="h-full p-6 sm:p-8 space-y-3">
            <h2 className="font-display text-2xl font-bold text-forest">Philosophy</h2>
            <p className="text-sm leading-relaxed text-forest/85">
              Good personal software should feel calm, instantaneous and yours. I prioritize
              privacy, clean tactile interfaces and zero unnecessary tracking. The roadmap is
              public, and you can upvote the features you want next.
            </p>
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

        <ScrollReveal delay={0.12}>
          <GlassCard className="h-full p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-olive" />
              <h2 className="font-display text-2xl font-bold text-forest">Get in touch</h2>
            </div>
            <p className="text-sm leading-relaxed text-forest/85">
              Found a bug, have a feature request or want to collaborate? Use the Contact page and
              I&apos;ll reply by email. Source code for each app is available on GitHub.
            </p>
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
      </div>
    </div>
  );
}
