import type { Metadata } from "next";
import Link from "next/link";
import { GlassCard } from "@/components/glass/GlassCard";
import { ScrollReveal } from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for Sourabh Labs — what data is collected, why, and how it is protected.",
};

const sections = [
  {
    title: "1. Overview",
    body: (
      <>
        Sourabh Labs (&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;the site&rdquo;), operated by
        Sourabh Samaddar, is built with privacy first. We do not sell your personal information, we
        do not run third-party advertising trackers, and we do not require user accounts to browse
        or download apps.
      </>
    ),
  },
  {
    title: "2. Information we collect",
    body: (
      <>
        <strong>Download statistics:</strong> When you download an app release, we record only the
        app identifier, version, timestamp, and an optional 2-letter country code provided by
        hosting headers. We do not store IP addresses, device fingerprints, or personal identifiers
        for download counts.
        <br />
        <br />
        <strong>Contact form submissions:</strong> If you send a message via the{" "}
        <Link href="/contact" className="font-semibold text-olive link-underline">
          Contact page
        </Link>
        , we collect the name, email address, subject, and message you submit so we can read and
        reply to your inquiry.
        <br />
        <br />
        <strong>Roadmap upvotes:</strong> Upvoting a roadmap item stores only an aggregate vote
        count and basic abuse-prevention rate-limit state—never a personal profile.
      </>
    ),
  },
  {
    title: "3. Cookies & local storage",
    body: (
      <>
        Public visitors are not tracked with analytics or advertising cookies. Authentication
        cookies (<code className="font-mono text-xs">HttpOnly</code>,{" "}
        <code className="font-mono text-xs">Secure</code>,{" "}
        <code className="font-mono text-xs">SameSite=Lax</code>) are used strictly for the
        protected Admin Console.
      </>
    ),
  },
  {
    title: "4. Where data is stored & third-party infrastructure",
    body: (
      <>
        <strong>Database storage:</strong> Contact form submissions, roadmap upvote counts, and
        aggregate download records are stored securely in a managed{" "}
        <strong>Neon PostgreSQL</strong> database hosted in Singapore (AWS{" "}
        <code className="font-mono text-xs">ap-southeast-1</code>) over encrypted TLS connections.
        <br />
        <br />
        <strong>Hosting, security &amp; downloads:</strong> The site is hosted on Vercel and
        routed through Cloudflare. Forms may use Cloudflare Turnstile to block automated spam.
        Release binaries are served via Cloudflare R2 signed links, and source repositories are
        hosted on GitHub. These providers process standard network metadata needed to deliver the
        site securely under their own privacy policies.
      </>
    ),
  },
  {
    title: "5. How we use your data",
    body: (
      <>
        Contact messages are used solely to respond to your bug report, feature request, or
        collaboration inquiry. Aggregate download and upvote counts help prioritize which apps and
        features to maintain next.
      </>
    ),
  },
  {
    title: "6. Data retention & deletion",
    body: (
      <>
        Contact messages are kept only as long as needed to handle your inquiry or maintain support
        history. You can request deletion of any message you sent by emailing us.
      </>
    ),
  },
  {
    title: "7. Offline & desktop/mobile apps",
    body: (
      <>
        Apps published on Sourabh Labs (such as MUSE Music and Sourabh PC Remote) are designed to
        work offline or over your local Wi-Fi network without unnecessary background telemetry. Any
        app-specific permissions are listed transparently on each app&apos;s page.
      </>
    ),
  },
  {
    title: "8. Changes to this policy",
    body: (
      <>
        We may update this Privacy Policy as the site or apps evolve. The &ldquo;Last
        updated&rdquo; date at the top reflects the latest revision.
      </>
    ),
  },
  {
    title: "9. Contact",
    body: (
      <>
        Questions or deletion requests? Reach out via the{" "}
        <Link href="/contact" className="font-semibold text-olive link-underline">
          Contact page
        </Link>{" "}
        or email{" "}
        <a
          href="mailto:ssamaddar93889@gmail.com"
          className="font-semibold text-olive link-underline"
        >
          ssamaddar93889@gmail.com
        </a>
        .
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <ScrollReveal>
      <GlassCard className="mx-auto max-w-3xl p-6 sm:p-10 space-y-6">
        <header className="space-y-2 border-b border-forest/12 pb-5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-forest">
            Privacy Policy
          </h1>
          <p className="text-xs font-semibold uppercase tracking-wider text-forest/65">
            Last updated: December 10, 2026
          </p>
        </header>

        <div className="space-y-6">
          {sections.map((section) => (
            <section key={section.title} className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-forest">{section.title}</h2>
              <div className="text-sm leading-relaxed text-forest/85">{section.body}</div>
            </section>
          ))}
        </div>
      </GlassCard>
    </ScrollReveal>
  );
}
