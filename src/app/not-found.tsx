import Link from "next/link";
import { GradientBlobs } from "@/components/glass/GradientBlobs";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center p-6">
      <GradientBlobs />
      <GlassCard strength="strong" className="max-w-md p-8 text-center space-y-4">
        <p className="font-mono text-sm font-bold text-burnt-700">ERROR 404</p>
        <h1 className="font-display text-4xl font-bold text-forest">Page Not Found</h1>
        <p className="text-sm text-forest/85">
          This route doesn&apos;t exist in Sourabh Labs. Head back home or browse the app catalog.
        </p>
        <div className="pt-2">
          <Link href="/">
            <GlassButton variant="primary">Back to Home</GlassButton>
          </Link>
        </div>
      </GlassCard>
    </main>
  );
}
