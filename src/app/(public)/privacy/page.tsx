import type { Metadata } from "next";
import { GlassCard } from "@/components/glass/GlassCard";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <GlassCard className="mx-auto max-w-3xl p-6 sm:p-8 space-y-4">
      <h1 className="font-display text-3xl font-bold text-forest">Privacy Policy</h1>
      <p className="text-sm leading-relaxed text-forest/85">
        Sourabh Labs respects your privacy. Download counts store only the app, version, timestamp,
        and optional 2-letter country code—never IP addresses, cookies, or personal identifiers.
        Messages submitted through the contact form are used solely to reply to your inquiry.
      </p>
    </GlassCard>
  );
}
