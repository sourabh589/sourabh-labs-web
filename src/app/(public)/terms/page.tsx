import type { Metadata } from "next";
import Link from "next/link";
import { GlassCard } from "@/components/glass/GlassCard";
import { ScrollReveal } from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms and Conditions for using Sourabh Labs and downloading its software.",
};

const sections = [
  {
    title: "1. Acceptance of terms",
    body: (
      <>
        By visiting this website or downloading any software from Sourabh Labs (&ldquo;we&rdquo;,
        &ldquo;us&rdquo;, &ldquo;the site&rdquo;), you agree to these Terms. If you do not agree,
        please do not use the site or the software.
      </>
    ),
  },
  {
    title: "2. About the software",
    body: (
      <>
        Sourabh Labs publishes Android and Windows applications, many of them open source. Each app
        is provided free of charge unless clearly stated otherwise on its page. Features,
        availability and release dates shown on the{" "}
        <Link href="/apps" className="font-semibold text-olive link-underline">
          Apps
        </Link>{" "}
        and{" "}
        <Link href="/roadmap" className="font-semibold text-olive link-underline">
          Roadmap
        </Link>{" "}
        pages are plans, not promises, and may change at any time.
      </>
    ),
  },
  {
    title: "3. License",
    body: (
      <>
        Source code published on GitHub is governed by the license in each repository. Compiled apps
        and installers downloaded from this site are licensed to you for personal use. Unless a
        repository license says otherwise, you may not resell the apps or present them as your own
        work.
      </>
    ),
  },
  {
    title: "4. No warranty",
    body: (
      <>
        The site and all software are provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;,
        without warranties of any kind, express or implied, including fitness for a particular
        purpose, reliability or uninterrupted availability. Apps that control your PC or access files
        should be used only on devices and networks you own or are authorized to use.
      </>
    ),
  },
  {
    title: "5. Limitation of liability",
    body: (
      <>
        To the fullest extent permitted by law, Sourabh Labs and its owner are not liable for any
        indirect, incidental or consequential damages, including data loss, device problems or lost
        profits, arising from your use of the site or the software.
      </>
    ),
  },
  {
    title: "6. Downloads and checksums",
    body: (
      <>
        Download files only from official links on this site or the official GitHub repositories.
        Compare the published checksum before installing. We are not responsible for copies obtained
        from other sources.
      </>
    ),
  },
  {
    title: "7. Acceptable use",
    body: (
      <>
        You agree not to attack, overload or probe the site for vulnerabilities without permission,
        send spam through the contact form, upload malicious content, or use the software for
        unlawful purposes.
      </>
    ),
  },
  {
    title: "8. Contact form and feedback",
    body: (
      <>
        Messages you send through the Contact page are used only to respond to you, as described in
        the{" "}
        <Link href="/privacy" className="font-semibold text-olive link-underline">
          Privacy Policy
        </Link>
        . Feature suggestions and feedback you send may be used to improve the apps without
        obligation or compensation to you.
      </>
    ),
  },
  {
    title: "9. Third-party services",
    body: (
      <>
        The site and apps may link to or rely on third-party services such as GitHub, Cloudflare,
        Vercel and Google. Those services have their own terms and privacy policies, and we are not
        responsible for them.
      </>
    ),
  },
  {
    title: "10. Intellectual property",
    body: (
      <>
        The Sourabh Labs name, logo and site design belong to Sourabh Samaddar. Open source code
        remains under its stated license.
      </>
    ),
  },
  {
    title: "11. Changes to these terms",
    body: (
      <>
        We may update these Terms from time to time. The date at the top shows the latest version,
        and continued use of the site means you accept the updated Terms.
      </>
    ),
  },
  {
    title: "12. Governing law",
    body: (
      <>
        These Terms are governed by the laws of India. Any dispute will be subject to the courts of
        Nabarangpur (Odisha).
      </>
    ),
  },
  {
    title: "13. Contact",
    body: (
      <>
        Questions about these Terms? Use the{" "}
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

export default function TermsPage() {
  return (
    <ScrollReveal>
      <GlassCard className="mx-auto max-w-3xl p-6 sm:p-10 space-y-6">
        <header className="space-y-2 border-b border-forest/12 pb-5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-forest">
            Terms and Conditions
          </h1>
          <p className="text-xs font-semibold uppercase tracking-wider text-forest/65">
            Last updated: December 10, 2026
          </p>
        </header>

        <div className="space-y-6">
          {sections.map((section) => (
            <section key={section.title} className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-forest">{section.title}</h2>
              <p className="text-sm leading-relaxed text-forest/85">{section.body}</p>
            </section>
          ))}
        </div>
      </GlassCard>
    </ScrollReveal>
  );
}
