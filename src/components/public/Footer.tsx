import Link from "next/link";
import { SourabhLabsLogo } from "@/components/brand/SourabhLabsLogo";

export function Footer() {
  return (
    <footer className="mt-20 px-4 pb-8 sm:px-6">
      <div className="glass glass-matte mx-auto max-w-6xl rounded-glass-lg px-6 py-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <SourabhLabsLogo />
            <p className="mt-2.5 text-sm text-forest/80">
              Apps, built with care. Android &amp; Windows software by Sourabh Samaddar.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-sm font-semibold text-forest">
            <Link href="/apps" className="link-underline">Apps</Link>
            <Link href="/roadmap" className="link-underline">Roadmap</Link>
            <Link href="/about" className="link-underline">About</Link>
            <Link href="/contact" className="link-underline">Contact</Link>
            <Link href="/privacy" className="link-underline">Privacy</Link>
            <Link href="/terms" className="link-underline">Terms</Link>
          </div>
        </div>
        <p className="mt-6 border-t border-forest/15 pt-4 text-xs font-medium text-forest/75">
          © {new Date().getFullYear()} Sourabh Labs. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
