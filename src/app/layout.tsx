import type { Metadata, Viewport } from "next";
import {
  Fraunces,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://sourabhlabs.dev"),
  title: {
    default: "Sourabh Labs — Apps, built with care.",
    template: "%s | Sourabh Labs",
  },
  description:
    "Personal software lab of Sourabh Samaddar. Discover and download thoughtfully crafted Android and Windows apps, explore source code, and follow the roadmap.",
  openGraph: {
    type: "website",
    siteName: "Sourabh Labs",
    title: "Sourabh Labs — Apps, built with care.",
    description:
      "Discover and download Android and Windows apps built by Sourabh Samaddar.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sourabh Labs — Apps, built with care.",
    description:
      "Discover and download Android and Windows apps built by Sourabh Samaddar.",
  },
};

export const viewport: Viewport = {
  themeColor: "#FEFAE0",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${fraunces.variable} ${spaceGrotesk.variable} ${jetbrains.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
