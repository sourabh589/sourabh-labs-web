import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@sourabhlabs.dev";
  const adminPass = process.env.SEED_ADMIN_PASSWORD || "ChangeMeNow!2026";
  const passwordHash = await argon2.hash(adminPass, { type: argon2.argon2id });

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Sourabh Samaddar",
      passwordHash,
      role: "ADMIN",
    },
  });

  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: { defaultTheme: "LIGHT" },
    create: {
      id: "default",
      siteName: "Sourabh Labs",
      ownerName: "Sourabh Samaddar",
      tagline: "Apps, built with care.",
      bio: "Independent software developer crafting offline-first Android apps and upcoming Windows desktop utilities.",
      contactEmail: adminEmail,
      githubOrgUrl: "https://github.com/sourabh589",
      seoTitle: "Sourabh Labs — Apps, built with care.",
      seoDescription:
        "Discover and download Android and Windows apps built by Sourabh Samaddar.",
      defaultTheme: "LIGHT",
      socialLinks: { github: "https://github.com/sourabh589" },
    },
  });

  const muse = await prisma.app.upsert({
    where: { slug: "muse-music" },
    update: { status: "PUBLISHED" },
    create: {
      name: "MUSE Music",
      slug: "muse-music",
      shortDescription:
        "Offline-first Android music player built with Jetpack Compose, synced lyrics, online radio, and Theme Studio.",
      fullDescription:
        "MUSE is a modern, distraction-free Android music player crafted in Kotlin and Jetpack Compose (Material 3). It blends fast local playback powered by Media3 with live Indian radio streams, synced .lrc lyrics, smart mood playlists, and customizable glass themes.",
      features: [
        "Offline-first Media3 playback with HLS radio support",
        "Synced .lrc lyrics & LRCLIB auto-fetch",
        "6 Theme Studio palettes & custom layouts",
        "Smart Recommendations & Auto Mood Playlists",
        "Built-in Ringtone Creator & tag editor",
        "Google Drive backup & Wi-Fi Music Room",
      ],
      platform: "ANDROID",
      status: "PUBLISHED",
      tags: ["Kotlin", "Jetpack Compose", "Music", "Material 3"],
      githubRepoUrl: "https://github.com/sourabh589/MUSE-Music",
      githubOwner: "sourabh589",
      githubRepo: "MUSE-Music",
      featured: true,
      sortOrder: 1,
      publishedAt: new Date(),
    },
  });

  await prisma.appVersion.upsert({
    where: { appId_versionName: { appId: muse.id, versionName: "1.3.2" } },
    update: { isLatest: true, isPublished: true },
    create: {
      appId: muse.id,
      versionName: "1.3.2",
      versionCode: 9,
      releaseNotes:
        "- Added HLS (.m3u8) live radio streaming support\n- Refined Material 3 progress slider\n- Improved live-verified Indian FM & Hindi radio station discovery",
      isLatest: true,
      isPublished: true,
    },
  });

  const pcRemoteApk = await prisma.app.upsert({
    where: { slug: "sourabh-pc-remote" },
    update: { status: "PUBLISHED" },
    create: {
      name: "Sourabh PC Remote",
      slug: "sourabh-pc-remote",
      shortDescription:
        "Control your Windows PC over local Wi-Fi with low-latency screen mirroring, media controls, and file transfer.",
      fullDescription:
        "Sourabh PC Remote turns your Android phone into a fast, private wireless controller for your Windows PC—no cloud servers required. Launch apps, control system volume, mirror your desktop, and transfer files directly over your home Wi-Fi.",
      features: [
        "100% local Wi-Fi — zero cloud tracking",
        "Low-latency live screen mirroring",
        "Touchpad, keyboard, media & volume controls",
        "Quick-launch shortcuts & local file transfer",
      ],
      platform: "ANDROID",
      status: "PUBLISHED",
      tags: ["Android", "Wi-Fi", "Utility", "Remote Control"],
      githubRepoUrl: "https://github.com/sourabh589/sourabh-pc-remote-apk",
      githubOwner: "sourabh589",
      githubRepo: "sourabh-pc-remote-apk",
      featured: true,
      sortOrder: 2,
      publishedAt: new Date(),
    },
  });

  await prisma.appVersion.upsert({
    where: { appId_versionName: { appId: pcRemoteApk.id, versionName: "3.0.1" } },
    update: { isLatest: true, isPublished: true },
    create: {
      appId: pcRemoteApk.id,
      versionName: "3.0.1",
      versionCode: 301,
      releaseNotes:
        "- Low-latency MJPEG live screen mirroring over local Wi-Fi\n- Added 13 quick-launch desktop shortcuts and file transfer\n- Improved system volume and media key reliability",
      isLatest: true,
      isPublished: true,
    },
  });

  const winSuite = await prisma.app.upsert({
    where: { slug: "pc-remote-windows-studio" },
    update: { status: "COMING_SOON" },
    create: {
      name: "PC Remote Desktop Suite",
      slug: "pc-remote-windows-studio",
      shortDescription:
        "Upcoming native Windows 11 companion app with QR pairing, system tray controls, and signed installer.",
      fullDescription:
        "A ground-up Windows 11 desktop suite for Sourabh Labs. Designed to pair seamlessly with your Android devices over local Wi-Fi, featuring hardware-accelerated screen streaming, encrypted pairing, and an effortless installer.",
      features: [
        "Native Windows 11 desktop interface",
        "Instant QR code pairing with Android companion",
        "System tray controls & auto-start support",
      ],
      platform: "WINDOWS",
      status: "COMING_SOON",
      tags: ["Windows 11", "Desktop", "Upcoming"],
      githubRepoUrl: "https://github.com/sourabh589/sourabh-pc-remote",
      githubOwner: "sourabh589",
      githubRepo: "sourabh-pc-remote",
      featured: true,
      sortOrder: 3,
    },
  });

  // Reset seeded roadmap items cleanly with 0 votes
  await prisma.roadmapVote.deleteMany({});
  await prisma.roadmapItem.deleteMany({});
  await prisma.roadmapItem.createMany({
    data: [
      {
        appId: muse.id,
        title: "HLS Live Radio & Material 3 Seekbar",
        description:
          "Reliable Indian FM/Hindi radio streams and crisp Material 3 playback controls.",
        platform: "ANDROID",
        status: "RELEASED",
        targetQuarter: "Q4 2026",
        sortOrder: 1,
        upvoteCount: 0,
      },
      {
        appId: pcRemoteApk.id,
        title: "Redesigned Matte Glass Mobile Controller UI",
        description:
          "Refreshed touch gestures, customizable macro pads, and faster reconnect.",
        platform: "ANDROID",
        status: "IN_PROGRESS",
        targetQuarter: "Q1 2027",
        sortOrder: 2,
        upvoteCount: 0,
      },
      {
        appId: winSuite.id,
        title: "Signed Windows 11 Native Installer (.EXE / .MSI)",
        description:
          "First public Windows desktop release with Smart App Control compatibility and QR pairing.",
        platform: "WINDOWS",
        status: "PLANNED",
        targetQuarter: "Q2 2027",
        sortOrder: 3,
        upvoteCount: 0,
      },
    ],
  });

  console.log("Seed completed for Sourabh Labs (light-only, 0 initial votes).");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
