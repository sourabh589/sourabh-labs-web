import { describe, it, expect } from "vitest";
import { appSchema, screenshotReorderSchema } from "@/lib/validations/schemas";
import { parseAppPermissions, formatFileSize } from "@/lib/app-permissions";
import { validateImageUpload, MAX_SCREENSHOT_BYTES } from "@/lib/upload-rules";

describe("Phase 2 — App form, screenshots & permissions", () => {
  it("validates app payload with metadata, icon data URI, and permissions", () => {
    const res = appSchema.safeParse({
      name: "MUSE Music",
      slug: "muse-music",
      iconUrl: "data:image/png;base64,iVBORw0KGgo=",
      shortDescription: "Offline-first Android music player built with Jetpack Compose.",
      fullDescription: "Full description with enough detail to pass validation cleanly.",
      platform: "ANDROID",
      status: "PUBLISHED",
      latestVersion: "1.3.2",
      latestChangelog: "Improved lyrics sync and reduced APK size.",
      minOsVersion: "Android 8.0+",
      fileSizeLabel: "14.2 MB",
      permissions: [
        {
          name: "android.permission.READ_MEDIA_AUDIO",
          reason: "Scan and play local music files on your device.",
          required: true,
        },
      ],
    });
    expect(res.success).toBe(true);
  });

  it("enforces JPG/PNG/WebP and 2 MB limit on screenshots", () => {
    expect(
      validateImageUpload({
        fileName: "home.webp",
        mimeType: "image/webp",
        sizeBytes: 500_000,
      }).ok
    ).toBe(true);

    expect(
      validateImageUpload({
        fileName: "huge.png",
        mimeType: "image/png",
        sizeBytes: MAX_SCREENSHOT_BYTES + 1,
      }).ok
    ).toBe(false);

    expect(
      validateImageUpload({
        fileName: "anim.gif",
        mimeType: "image/gif",
        sizeBytes: 100_000,
      }).ok
    ).toBe(false);
  });

  it("enforces max 8 screenshot IDs on reorder", () => {
    const nineIds = Array.from({ length: 9 }, (_, i) => `clz1234567890abcdef12345${i}`);
    expect(screenshotReorderSchema.safeParse({ orderedIds: nineIds }).success).toBe(false);
  });

  it("parses permissions safely and formats file sizes", () => {
    expect(parseAppPermissions(null)).toEqual([]);
    expect(
      parseAppPermissions([
        { name: "android.permission.INTERNET", reason: "Fetch lyrics", required: false },
      ])
    ).toEqual([
      { name: "android.permission.INTERNET", reason: "Fetch lyrics", required: false },
    ]);
    expect(formatFileSize(14_889_779)).toBe("14.2 MB");
  });
});
