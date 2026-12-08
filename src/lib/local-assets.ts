import fs from "node:fs";
import path from "node:path";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const IMG_EXTS = [".webp", ".png", ".jpg", ".jpeg", ".svg"];

export function resolveProfilePhoto(dbAvatarUrl?: string | null): string | null {
  if (dbAvatarUrl) return dbAvatarUrl;
  for (const ext of IMG_EXTS) {
    const rel = `/images/profile${ext}`;
    if (fs.existsSync(path.join(PUBLIC_DIR, "images", `profile${ext}`))) {
      return rel;
    }
  }
  return null;
}

export function resolveAppIcon(slug: string, dbIconUrl?: string | null): string | null {
  if (dbIconUrl) return dbIconUrl;
  for (const ext of IMG_EXTS) {
    const full = path.join(PUBLIC_DIR, "images", "apps", slug, `icon${ext}`);
    if (fs.existsSync(full)) {
      return `/images/apps/${slug}/icon${ext}`;
    }
  }
  return null;
}

export function resolveLocalScreenshots(
  slug: string,
  appName: string
): { id: string; url: string; altText: string; caption: string | null }[] {
  const dir = path.join(PUBLIC_DIR, "images", "apps", slug, "screenshots");
  if (!fs.existsSync(dir)) return [];

  const files = fs
    .readdirSync(dir)
    .filter((f) => IMG_EXTS.some((ext) => f.toLowerCase().endsWith(ext)))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  return files.map((file, idx) => ({
    id: `local-${slug}-${idx}`,
    url: `/images/apps/${slug}/screenshots/${file}`,
    altText: `${appName} screenshot ${idx + 1}`,
    caption: null,
  }));
}
