import { prisma } from "@/lib/prisma";

export type EditablePageSlug = "about" | "terms" | "privacy";

export interface PageContentData {
  slug: EditablePageSlug;
  title: string;
  subtitle: string;
  body: string;
  updatedAt?: string;
  isCustomized?: boolean;
}

export const DEFAULT_PAGES: Record<EditablePageSlug, PageContentData> = {
  about: {
    slug: "about",
    title: "About Sourabh Labs",
    subtitle: "Independent software for Android and Windows",
    body: `I'm **Sourabh Samaddar**, an independent developer building fast, respectful, offline-capable software for Android and Windows. Sourabh Labs is where I publish my apps, share my progress openly, and learn in public.

Every app here follows the same principles: open source code, transparent changelogs, verifiable checksums for downloads, and no unnecessary background tracking. If something collects data, I tell you exactly what and why.

## What I build
- **MUSE Music:** an offline-first Android music player built with Kotlin and Jetpack Compose, with synced lyrics, live Indian radio and customizable themes.
- **Sourabh PC Remote:** an Android app that controls your Windows PC over local Wi-Fi, with screen mirroring, media controls and file transfer.
- **PC Remote Desktop Suite:** a native Windows 11 companion app, currently in development.

## Tech stack
- Kotlin and Jetpack Compose, Android Media3 and Room
- Python and FastAPI, TypeScript and Next.js
- PostgreSQL and Prisma, Tailwind CSS and Framer Motion
- Windows 11 desktop tools, Cloudflare R2 and GitHub Actions

## Philosophy
Good personal software should feel calm, instantaneous and yours. I prioritize privacy, clean tactile interfaces and zero unnecessary tracking. The roadmap is public, and you can upvote the features you want next.

## Get in touch
Found a bug, have a feature request or want to collaborate? Use the Contact page and I'll reply by email. Source code for each app is available on GitHub.`,
  },
  terms: {
    slug: "terms",
    title: "Terms and Conditions",
    subtitle: "Last updated: December 10, 2026",
    body: `## 1. Acceptance of terms
By visiting this website or downloading any software from Sourabh Labs ("we", "us", "the site"), you agree to these Terms. If you do not agree, please do not use the site or the software.

## 2. About the software
Sourabh Labs publishes Android and Windows applications, many of them open source. Each app is provided free of charge unless clearly stated otherwise on its page. Features, availability and release dates shown on the Apps and Roadmap pages are plans, not promises, and may change at any time.

## 3. License
Source code published on GitHub is governed by the license in each repository. Compiled apps and installers downloaded from this site are licensed to you for personal use. Unless a repository license says otherwise, you may not resell the apps or present them as your own work.

## 4. No warranty
The site and all software are provided "as is" and "as available", without warranties of any kind, express or implied, including fitness for a particular purpose, reliability or uninterrupted availability. Apps that control your PC or access files should be used only on devices and networks you own or are authorized to use.

## 5. Limitation of liability
To the fullest extent permitted by law, Sourabh Labs and its owner are not liable for any indirect, incidental or consequential damages, including data loss, device problems or lost profits, arising from your use of the site or the software.

## 6. Downloads and checksums
Download files only from official links on this site or the official GitHub repositories. Compare the published checksum before installing. We are not responsible for copies obtained from other sources.

## 7. Acceptable use
You agree not to attack, overload or probe the site for vulnerabilities without permission, send spam through the contact form, upload malicious content, or use the software for unlawful purposes.

## 8. Contact form and feedback
Messages you send through the Contact page are used only to respond to you, as described in the Privacy Policy. Feature suggestions and feedback you send may be used to improve the apps without obligation or compensation to you.

## 9. Third-party services
The site and apps may link to or rely on third-party services such as GitHub, Cloudflare, Vercel and Google. Those services have their own terms and privacy policies, and we are not responsible for them.

## 10. Intellectual property
The Sourabh Labs name, logo and site design belong to Sourabh Samaddar. Open source code remains under its stated license.

## 11. Changes to these terms
We may update these Terms from time to time. The date at the top shows the latest version, and continued use of the site means you accept the updated Terms.

## 12. Governing law
These Terms are governed by the laws of India. Any dispute will be subject to the courts of Nabarangpur (Odisha).

## 13. Contact
Questions about these Terms? Use the Contact page or email ssamaddar93889@gmail.com.`,
  },
  privacy: {
    slug: "privacy",
    title: "Privacy Policy",
    subtitle: "Last updated: December 10, 2026",
    body: `## 1. Overview
Sourabh Labs ("we", "us", "the site"), operated by Sourabh Samaddar, is built with privacy first. We do not sell your personal information, we do not run third-party advertising trackers, and we do not require user accounts to browse or download apps.

## 2. Information we collect
- **Download statistics:** When you download an app release, we record only the app identifier, version, timestamp, and an optional 2-letter country code provided by hosting headers. We do not store IP addresses, device fingerprints, or personal identifiers for download counts.
- **Contact form submissions:** If you send a message via the Contact page, we collect the name, email address, subject, and message you submit so we can read and reply to your inquiry.
- **Roadmap upvotes:** Upvoting a roadmap item stores only an aggregate vote count and basic abuse-prevention rate-limit state—never a personal profile.

## 3. Cookies & local storage
Public visitors are not tracked with analytics or advertising cookies. Authentication cookies (HttpOnly, Secure, SameSite=Lax) are used strictly for the protected Admin Console.

## 4. Where data is stored & third-party infrastructure
- **Database storage:** Contact form submissions, roadmap upvote counts, and aggregate download records are stored securely in a managed Neon PostgreSQL database hosted in Singapore (AWS ap-southeast-1) over encrypted TLS connections.
- **Hosting, security & downloads:** The site is hosted on Vercel and routed through Cloudflare. Forms may use Cloudflare Turnstile to block automated spam. Release binaries are served via Cloudflare R2 signed links, and source repositories are hosted on GitHub. These providers process standard network metadata needed to deliver the site securely under their own privacy policies.

## 5. How we use your data
Contact messages are used solely to respond to your bug report, feature request, or collaboration inquiry. Aggregate download and upvote counts help prioritize which apps and features to maintain next.

## 6. Data retention & deletion
Contact messages are kept only as long as needed to handle your inquiry or maintain support history. You can request deletion of any message you sent by emailing us.

## 7. Offline & desktop/mobile apps
Apps published on Sourabh Labs (such as MUSE Music and Sourabh PC Remote) are designed to work offline or over your local Wi-Fi network without unnecessary background telemetry. Any app-specific permissions are listed transparently on each app's page.

## 8. Changes to this policy
We may update this Privacy Policy as the site or apps evolve. The "Last updated" date at the top reflects the latest revision.

## 9. Contact
Questions or deletion requests? Reach out via the Contact page or email ssamaddar93889@gmail.com.`,
  },
};

export async function getPageContent(slug: EditablePageSlug): Promise<PageContentData> {
  const fallback = DEFAULT_PAGES[slug];
  try {
    const row = await prisma.pageContent.findUnique({ where: { slug } });
    if (!row) return { ...fallback, isCustomized: false };
    return {
      slug,
      title: row.title,
      subtitle: row.subtitle ?? "",
      body: row.body,
      updatedAt: row.updatedAt.toISOString(),
      isCustomized: true,
    };
  } catch {
    return { ...fallback, isCustomized: false };
  }
}

export async function getAllEditablePages(): Promise<PageContentData[]> {
  const slugs: EditablePageSlug[] = ["about", "terms", "privacy"];
  return Promise.all(slugs.map((s) => getPageContent(s)));
}
