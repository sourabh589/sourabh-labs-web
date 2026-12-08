import type { Metadata } from "next";
import { GlassCard } from "@/components/glass/GlassCard";

export const metadata: Metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <GlassCard className="mx-auto max-w-3xl p-6 sm:p-8 space-y-4">
      <h1 className="font-display text-3xl font-bold text-forest">Terms of Use</h1>
      <p className="text-sm leading-relaxed text-forest/85">
        All apps distributed on Sourabh Labs are provided as-is under their respective open-source
        or software licenses listed in each GitHub repository. Always verify SHA-256 checksums
        before installing binary releases.
      </p>
    </GlassCard>
  );
}
