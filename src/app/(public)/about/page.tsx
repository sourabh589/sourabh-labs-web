import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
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

export default async function AboutPage() {
  const page = await getPageContent("about");

  return (
    <div className="space-y-8">
      <ScrollReveal>
        <section className="space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-olive/12 px-3 py-1 text-xs font-bold uppercase tracking-wider text-olive">
            <ShieldCheck className="h-3.5 w-3.5" /> {page.subtitle || "Sourabh Labs"}
          </span>
          <h1 className="font-display text-4xl font-bold text-forest">{page.title}</h1>
        </section>
      </ScrollReveal>

      <ScrollReveal delay={0.05}>
        <GlassCard className="p-6 sm:p-10 space-y-6">
          <SimpleMarkdown content={page.body} />

          <div className="flex flex-wrap gap-3 border-t border-forest/12 pt-5">
            <Link href="/roadmap">
              <GlassButton variant="primary" size="sm">
                Public Roadmap <ArrowRight className="h-3.5 w-3.5" />
              </GlassButton>
            </Link>
            <Link href="/contact">
              <GlassButton variant="glass" size="sm">
                Contact Page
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
  );
}
