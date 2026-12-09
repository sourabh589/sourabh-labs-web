export type ReleaseFileType = "APK" | "EXE" | "MSI";

export const MAX_APK_BYTES = 250 * 1024 * 1024; // 250 MB
export const MAX_WINDOWS_INSTALLER_BYTES = 500 * 1024 * 1024; // 500 MB
export const MAX_SCREENSHOT_BYTES = 2 * 1024 * 1024; // 2 MB

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const RELEASE_UPLOAD_RULES: Record<
  ".apk" | ".exe" | ".msi",
  {
    fileType: ReleaseFileType;
    maxBytes: number;
    maxLabel: string;
    allowedMimeTypes: Set<string>;
    defaultMimeType: string;
  }
> = {
  ".apk": {
    fileType: "APK",
    maxBytes: MAX_APK_BYTES,
    maxLabel: "250 MB",
    allowedMimeTypes: new Set([
      "application/vnd.android.package-archive",
      "application/octet-stream",
    ]),
    defaultMimeType: "application/vnd.android.package-archive",
  },
  ".exe": {
    fileType: "EXE",
    maxBytes: MAX_WINDOWS_INSTALLER_BYTES,
    maxLabel: "500 MB",
    allowedMimeTypes: new Set([
      "application/x-msdownload",
      "application/vnd.microsoft.portable-executable",
      "application/x-dosexec",
      "application/octet-stream",
    ]),
    defaultMimeType: "application/x-msdownload",
  },
  ".msi": {
    fileType: "MSI",
    maxBytes: MAX_WINDOWS_INSTALLER_BYTES,
    maxLabel: "500 MB",
    allowedMimeTypes: new Set([
      "application/x-msi",
      "application/octet-stream",
    ]),
    defaultMimeType: "application/x-msi",
  },
};

export type ReleaseValidationResult =
  | {
      ok: true;
      fileType: ReleaseFileType;
      normalizedMimeType: string;
      maxBytes: number;
    }
  | {
      ok: false;
      error: string;
    };

export function getFileExtension(fileName: string): string {
  const clean = fileName.trim().toLowerCase();
  const dot = clean.lastIndexOf(".");
  return dot >= 0 ? clean.slice(dot) : "";
}

export function validateReleaseUpload(params: {
  fileName: string;
  mimeType?: string;
  sizeBytes: number;
}): ReleaseValidationResult {
  const ext = getFileExtension(params.fileName);

  if (ext !== ".apk" && ext !== ".exe" && ext !== ".msi") {
    return {
      ok: false,
      error:
        "Only .apk (max 250 MB), .exe (max 500 MB), and .msi (max 500 MB) release files are allowed.",
    };
  }

  const rule = RELEASE_UPLOAD_RULES[ext];

  if (!Number.isFinite(params.sizeBytes) || params.sizeBytes <= 0) {
    return { ok: false, error: "File size must be greater than 0 bytes." };
  }

  if (params.sizeBytes > rule.maxBytes) {
    return {
      ok: false,
      error: `${rule.fileType} files cannot exceed ${rule.maxLabel}.`,
    };
  }

  const rawMime = (params.mimeType || "").trim().toLowerCase();
  const normalizedMimeType = rawMime || rule.defaultMimeType;

  if (!rule.allowedMimeTypes.has(normalizedMimeType)) {
    return {
      ok: false,
      error: `Invalid MIME type (${normalizedMimeType}) for a ${rule.fileType} release file.`,
    };
  }

  return {
    ok: true,
    fileType: rule.fileType,
    normalizedMimeType,
    maxBytes: rule.maxBytes,
  };
}

export function validateImageUpload(params: {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}): { ok: true } | { ok: false; error: string } {
  const ext = getFileExtension(params.fileName);
  const allowedExts = new Set([".jpg", ".jpeg", ".png", ".webp"]);
  if (!allowedExts.has(ext) || !ALLOWED_IMAGE_MIME_TYPES.has(params.mimeType.toLowerCase())) {
    return { ok: false, error: "Only JPG, PNG, and WebP images are allowed." };
  }
  if (!Number.isFinite(params.sizeBytes) || params.sizeBytes <= 0) {
    return { ok: false, error: "Image file cannot be empty." };
  }
  if (params.sizeBytes > MAX_SCREENSHOT_BYTES) {
    return { ok: false, error: "Image size cannot exceed 2 MB." };
  }
  return { ok: true };
}
