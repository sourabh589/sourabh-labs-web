import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { requireAdmin } from "@/lib/auth";
import { presignSchema } from "@/lib/validations/schemas";
import {
  createSignedUploadUrl,
  isR2Configured,
  validateImageUpload,
  validateReleaseUpload,
} from "@/lib/storage";

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isR2Configured()) {
    return NextResponse.json(
      { error: "Cloudflare R2 storage is not configured on the server." },
      { status: 503 }
    );
  }

  const parsed = presignSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { appSlug, versionName, fileName, mimeType, sizeBytes, kind } = parsed.data;
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  let contentType = mimeType;

  if (kind === "IMAGE") {
    const check = validateImageUpload({ fileName, mimeType, sizeBytes });
    if (!check.ok) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }
  } else {
    const check = validateReleaseUpload({ fileName, mimeType, sizeBytes });
    if (!check.ok) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }
    contentType = check.normalizedMimeType;
  }

  const prefix = kind === "IMAGE" ? "public/images" : "private";
  const storageKey = `${prefix}/${appSlug}/${versionName}/${crypto.randomUUID()}-${safeName}`;
  const uploadUrl = await createSignedUploadUrl({
    key: storageKey,
    contentType,
    contentLength: sizeBytes,
  });

  return NextResponse.json({ uploadUrl, storageKey, contentType });
}
