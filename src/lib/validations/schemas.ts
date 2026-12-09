import { z } from "zod";
import { MAX_WINDOWS_INSTALLER_BYTES } from "@/lib/upload-rules";

const imageUrlOrDataUri = z
  .string()
  .max(3_000_000, "Image payload is too large (max 2 MB).")
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("https://") ||
      val.startsWith("http://") ||
      val.startsWith("/") ||
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(val),
    "Must be a valid image URL or uploaded JPG/PNG/WebP image"
  );

export const appPermissionSchema = z.object({
  name: z.string().trim().min(2, "Permission name is required").max(120),
  reason: z.string().trim().min(3, "Reason is required").max(300),
  required: z.boolean().default(true),
});

export const appSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only"),
  shortDescription: z.string().trim().min(10).max(220),
  fullDescription: z.string().trim().min(20).max(12000),
  features: z.array(z.string().trim().min(2).max(140)).default([]),
  platform: z.enum(["ANDROID", "WINDOWS", "CROSS_PLATFORM"]),
  status: z.enum(["DRAFT", "PUBLISHED", "COMING_SOON", "ARCHIVED"]),
  tags: z.array(z.string().trim().min(1).max(32)).default([]),
  iconUrl: imageUrlOrDataUri.optional().or(z.literal("")),
  latestVersion: z.string().trim().max(40).optional().or(z.literal("")),
  latestChangelog: z.string().trim().max(10000).optional().or(z.literal("")),
  minOsVersion: z.string().trim().max(60).optional().or(z.literal("")),
  fileSizeLabel: z.string().trim().max(40).optional().or(z.literal("")),
  permissions: z.array(appPermissionSchema).max(40).default([]),
  githubRepoUrl: z.string().url().optional().or(z.literal("")),
  playStoreUrl: z.string().url().optional().or(z.literal("")),
  privacyPolicyUrl: z.string().url().optional().or(z.literal("")),
  featured: z.boolean().default(false),
});

export const screenshotReorderSchema = z.object({
  orderedIds: z.array(z.string().cuid()).min(1).max(8),
});

export const presignSchema = z.object({
  appSlug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Invalid app slug"),
  versionName: z
    .string()
    .min(1)
    .max(32)
    .regex(/^[a-zA-Z0-9._-]+$/, "Invalid version name"),
  fileName: z.string().min(3).max(160),
  mimeType: z.string().max(120).optional().default(""),
  sizeBytes: z.number().int().positive().max(MAX_WINDOWS_INSTALLER_BYTES),
  kind: z.enum(["BINARY", "IMAGE"]),
});

export const completeUploadSchema = z.object({
  appId: z.string().cuid(),
  versionName: z
    .string()
    .min(1)
    .max(32)
    .regex(/^[a-zA-Z0-9._-]+$/, "Invalid version name"),
  versionCode: z.number().int().positive().optional(),
  releaseNotes: z.string().min(4).max(10000),
  fileName: z.string().min(3).max(160),
  fileType: z.enum(["APK", "EXE", "MSI"]),
  mimeType: z.string().min(3),
  sizeBytes: z.number().int().positive().max(MAX_WINDOWS_INSTALLER_BYTES),
  sha256: z.string().regex(/^[a-f0-9]{64}$/i, "Invalid SHA-256 checksum"),
  storageKey: z.string().min(5),
  publishNow: z.boolean().default(true),
  syncToGitHub: z.boolean().default(true),
});

export const roadmapSchema = z.object({
  appId: z.string().cuid().nullable().optional(),
  title: z.string().min(3).max(120),
  description: z.string().min(8).max(2000),
  platform: z.enum(["ANDROID", "WINDOWS", "CROSS_PLATFORM"]),
  status: z.enum(["PLANNED", "IN_PROGRESS", "RELEASED"]),
  targetQuarter: z.string().max(24).optional().or(z.literal("")),
  sortOrder: z.number().int().default(0),
});

export const contactSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  subject: z.string().min(3).max(140),
  body: z.string().min(10).max(4000),
  website: z.string().max(0).optional(),
  turnstileToken: z.string().min(1),
});

export const replySchema = z.object({
  replyText: z.string().min(4).max(4000),
});

export const settingsSchema = z.object({
  siteName: z.string().min(2).max(60),
  ownerName: z.string().min(2).max(80),
  tagline: z.string().min(3).max(140),
  bio: z.string().min(10).max(4000),
  avatarUrl: z.string().url().optional().or(z.literal("")),
  contactEmail: z.string().email(),
  githubOrgUrl: z.string().url(),
  socialLinks: z.record(z.string(), z.string()),
  seoTitle: z.string().min(5).max(120),
  seoDescription: z.string().min(10).max(300),
  defaultTheme: z.enum(["SYSTEM", "LIGHT", "DARK"]),
});
