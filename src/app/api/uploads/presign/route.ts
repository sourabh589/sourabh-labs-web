import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { requireAdmin } from "@/lib/auth";
import { presignSchema } from "@/lib/validations/schemas";
import {
  ALLOWED_BINARY_TYPES,
  ALLOWED_IMAGE_TYPES,
  createSignedUploadUrl,
} from "@/lib/storage";

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = presignSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { appSlug, versionName, fileName, mimeType, sizeBytes, kind } = parsed.data;
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");

  if (kind === "IMAGE") {
    if (!ALLOWED_IMAGE_TYPES.has(mimeType) || sizeBytes > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Invalid image type or size (>10MB)." },
        { status: 400 }
      );
    }
  } else {
    const rule = ALLOWED_BINARY_TYPES[mimeType];
    if (!rule || sizeBytes > rule.maxBytes) {
      return NextResponse.json(
        { error: "Unsupported installer file type or size." },
        { status: 400 }
      );
    }
  }

  const storageKey = `private/${appSlug}/${versionName}/${crypto.randomUUID()}-${safeName}`;
  const uploadUrl = await createSignedUploadUrl({
    key: storageKey,
    contentType: mimeType,
    contentLength: sizeBytes,
  });

  return NextResponse.json({ uploadUrl, storageKey });
}
