import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import {
  MAX_APK_BYTES,
  MAX_WINDOWS_INSTALLER_BYTES,
  validateReleaseUpload,
} from "@/lib/upload-rules";
import { completeUploadSchema } from "@/lib/validations/schemas";

const mockFindUnique = vi.fn();
const mockTransaction = vi.fn();
const mockDownloadEventCreate = vi.fn();
const mockAppFileUpdate = vi.fn();
const mockAppUpdate = vi.fn();
const mockCreateSignedDownloadUrl = vi.fn();
const mockIsR2Configured = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: {
    appFile: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
      update: (...args: unknown[]) => mockAppFileUpdate(...args),
    },
    app: {
      update: (...args: unknown[]) => mockAppUpdate(...args),
    },
    downloadEvent: {
      create: (...args: unknown[]) => mockDownloadEventCreate(...args),
    },
    $transaction: (...args: unknown[]) => mockTransaction(...args),
  },
}));

vi.mock("@/lib/storage", () => ({
  createSignedDownloadUrl: (...args: unknown[]) => mockCreateSignedDownloadUrl(...args),
  isR2Configured: () => mockIsR2Configured(),
}));

vi.mock("@/lib/rate-limit", () => ({
  enforceRateLimit: vi.fn().mockResolvedValue({ ok: true, remaining: 10 }),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Phase 1 — Release upload validation", () => {
  it("allows valid APK, EXE, and MSI files within size limits", () => {
    expect(
      validateReleaseUpload({
        fileName: "muse-music-v1.3.2.apk",
        mimeType: "application/vnd.android.package-archive",
        sizeBytes: 25 * 1024 * 1024,
      })
    ).toMatchObject({ ok: true, fileType: "APK" });

    expect(
      validateReleaseUpload({
        fileName: "pc-remote-setup.exe",
        mimeType: "application/x-msdownload",
        sizeBytes: 80 * 1024 * 1024,
      })
    ).toMatchObject({ ok: true, fileType: "EXE" });

    expect(
      validateReleaseUpload({
        fileName: "pc-remote-installer.msi",
        mimeType: "",
        sizeBytes: 120 * 1024 * 1024,
      })
    ).toMatchObject({ ok: true, fileType: "MSI" });
  });

  it("rejects ZIP and other disallowed extensions", () => {
    const zip = validateReleaseUpload({
      fileName: "bundle.zip",
      mimeType: "application/zip",
      sizeBytes: 1024,
    });
    expect(zip.ok).toBe(false);

    const script = validateReleaseUpload({
      fileName: "malware.sh",
      mimeType: "application/octet-stream",
      sizeBytes: 1024,
    });
    expect(script.ok).toBe(false);
  });

  it("rejects oversized APK (>250MB) and EXE/MSI (>500MB)", () => {
    expect(
      validateReleaseUpload({
        fileName: "huge.apk",
        mimeType: "application/vnd.android.package-archive",
        sizeBytes: MAX_APK_BYTES + 1,
      }).ok
    ).toBe(false);

    expect(
      validateReleaseUpload({
        fileName: "huge.exe",
        mimeType: "application/x-msdownload",
        sizeBytes: MAX_WINDOWS_INSTALLER_BYTES + 1,
      }).ok
    ).toBe(false);
  });

  it("rejects ZIP in completeUploadSchema", () => {
    const res = completeUploadSchema.safeParse({
      appId: "clz1234567890abcdef123456",
      versionName: "1.0.0",
      releaseNotes: "Initial release notes",
      fileName: "app.zip",
      fileType: "ZIP",
      mimeType: "application/zip",
      sizeBytes: 1024,
      sha256: "a".repeat(64),
      storageKey: "private/app/1.0.0/app.zip",
    });
    expect(res.success).toBe(false);
  });
});

describe("Phase 1 — Download counting route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("increments file & app download counters and redirects with no-store", async () => {
    const { GET } = await import("@/app/api/download/[fileId]/route");

    mockIsR2Configured.mockReturnValue(true);
    mockCreateSignedDownloadUrl.mockResolvedValue("https://r2.example.com/signed-apk");
    mockFindUnique.mockResolvedValue({
      id: "file_1",
      fileName: "muse.apk",
      storageKey: "private/muse-music/1.3.2/muse.apk",
      isPublic: true,
      githubDownloadUrl: null,
      versionId: "ver_1",
      version: {
        isPublished: true,
        appId: "app_1",
        app: { slug: "muse-music", status: "PUBLISHED" },
      },
    });
    mockTransaction.mockResolvedValue([]);

    const req = new NextRequest("https://sourabh-labs-web.vercel.app/api/download/file_1");
    const res = await GET(req, { params: Promise.resolve({ fileId: "file_1" }) });

    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("https://r2.example.com/signed-apk");
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(mockTransaction).toHaveBeenCalledTimes(1);
    expect(mockDownloadEventCreate).toHaveBeenCalledTimes(1);
    expect(mockAppFileUpdate).toHaveBeenCalledWith({
      where: { id: "file_1" },
      data: { downloadCount: { increment: 1 } },
    });
    expect(mockAppUpdate).toHaveBeenCalledWith({
      where: { id: "app_1" },
      data: { downloadCount: { increment: 1 } },
    });
  });

  it("returns 404 and does not increment counts when file is unpublished", async () => {
    const { GET } = await import("@/app/api/download/[fileId]/route");

    mockFindUnique.mockResolvedValue({
      id: "file_2",
      fileName: "draft.apk",
      storageKey: "private/draft/0.1/draft.apk",
      isPublic: false,
      githubDownloadUrl: null,
      versionId: "ver_2",
      version: {
        isPublished: false,
        appId: "app_2",
        app: { slug: "draft-app", status: "DRAFT" },
      },
    });

    const req = new NextRequest("https://sourabh-labs-web.vercel.app/api/download/file_2");
    const res = await GET(req, { params: Promise.resolve({ fileId: "file_2" }) });

    expect(res.status).toBe(404);
    expect(mockTransaction).not.toHaveBeenCalled();
  });
});
