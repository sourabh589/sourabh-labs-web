import type { Metadata } from "next";
import { GlassCard } from "@/components/glass/GlassCard";
import { ScrollReveal } from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "About",
  description: "About Sourabh Samaddar and the story behind Sourabh Labs.",
};

const stack = [
  "Kotlin & Jetpack Compose",
  "Android Media3 & Room",
  "Python & FastAPI",
  "TypeScript & Next.js",
  "PostgreSQL & Prisma",
  "Tailwind CSS & Framer Motion",
  "Windows 11 Desktop Tools",
  "Cloudflare R2 & GitHub Actions",
];

export default function AboutPage() {
  return (
    <div className="space-y-10">
      <ScrollReveal>
        <section className="space-y-3">
          <h1 className="font-display text-4xl font-bold text-forest">About Sourabh Labs</h1>
          <p className="max-w-2xl text-forest/85 leading-relaxed">
            I&apos;m <strong>Sourabh Samaddar</strong>, an independent developer focused on crafting
            fast, respectful, offline-capable software for Android and Windows. Every app published
            under Sourabh Labs is built with transparent changelogs, verifiable checksums, and open
            source repositories.
          </p>
        </section>
      </ScrollReveal>

      <ScrollReveal delay={0.06}>
        <GlassCard className="p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-2xl font-bold text-forest">Core Tech Stack</h2>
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

      <ScrollReveal delay={0.1}>
        <GlassCard className="p-6 sm:p-8 space-y-3">
          <h2 className="font-display text-2xl font-bold text-forest">
            Design &amp; Engineering Philosophy
          </h2>
          <p className="text-sm leading-relaxed text-forest/85">
            Good personal software should feel calm, instantaneous, and yours. Whether it&apos;s an
            offline music player or a local Wi-Fi PC controller, Sourabh Labs prioritizes privacy,
            clean tactile interfaces, and zero unnecessary background tracking.
          </p>
        </GlassCard>
      </ScrollReveal>
    </div>
  );
}
