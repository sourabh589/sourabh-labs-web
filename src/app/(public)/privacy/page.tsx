import type { Metadata } from "next";
import { GlassCard } from "@/components/glass/GlassCard";
import { ScrollReveal } from "@/components/motion/MotionPrimitives";
import { SimpleMarkdown } from "@/components/public/SimpleMarkdown";
import { getPageContent } from "@/lib/page-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent("privacy");
  return {
    title: page.title,
    description: "Privacy Policy for Sourabh Labs — what data is collected, why, and how it is protected.",
  };
}

export default async function PrivacyPage() {
  const page = await getPageContent("privacy");

  return (
    <ScrollReveal>
      <GlassCard className="mx-auto max-w-3xl p-6 sm:p-10 space-y-6">
        <header className="space-y-2 border-b border-forest/12 pb-5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-forest">
            {page.title}
          </h1>
          {page.subtitle && (
            <p className="text-xs font-semibold uppercase tracking-wider text-forest/65">
              {page.subtitle}
            </p>
          )}
        </header>

        <SimpleMarkdown content={page.body} />
      </GlassCard>
    </ScrollReveal>
  );
}
