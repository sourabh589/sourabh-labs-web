import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import crypto from "node:crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { isR2Configured, r2, validateImageUpload } from "@/lib/storage";
import { screenshotReorderSchema } from "@/lib/validations/schemas";

const MAX_SCREENSHOTS_PER_APP = 8;

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const app = await prisma.app.findUnique({
    where: { id },
    include: { screenshots: { orderBy: { sortOrder: "asc" } } },
  });

  if (!app) {
    return NextResponse.json({ error: "App not found" }, { status: 404 });
  }

  if (app.screenshots.length >= MAX_SCREENSHOTS_PER_APP) {
    return NextResponse.json(
      { error: `Maximum ${MAX_SCREENSHOTS_PER_APP} screenshots allowed per app.` },
      { status: 400 }
    );
  }

  const contentType = req.headers.get("content-type") || "";
  if (!contentType.includes("multipart/form-data")) {
    return NextResponse.json(
      { error: "Expected multipart/form-data image upload." },
      { status: 400 }
    );
  }

  const formData = await req.formData();
  const file = formData.get("file");
  const altTextInput = String(formData.get("altText") || "").trim();
  const captionInput = String(formData.get("caption") || "").trim();

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing image file." }, { status: 400 });
  }

  const check = validateImageUpload({
    fileName: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
  });

  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const r2PublicUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");

  let url: string;
  let storageKey: string;

  if (isR2Configured() && r2PublicUrl) {
    storageKey = `public/screenshots/${app.slug}/${crypto.randomUUID()}-${safeName}`;
    await r2.send(
      new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME || "sourabh-labs-releases",
        Key: storageKey,
        Body: buffer,
        ContentType: file.type,
      })
    );
    url = `${r2PublicUrl}/${storageKey}`;
  } else {
    storageKey = `inline:${app.slug}:${crypto.randomUUID()}`;
    url = `data:${file.type};base64,${buffer.toString("base64")}`;
  }

  const nextSortOrder =
    app.screenshots.length > 0
      ? Math.max(...app.screenshots.map((s) => s.sortOrder)) + 1
      : 0;

  const screenshot = await prisma.screenshot.create({
    data: {
      appId: app.id,
      url,
      storageKey,
      altText: altTextInput || `${app.name} screenshot ${app.screenshots.length + 1}`,
      caption: captionInput || null,
      sortOrder: nextSortOrder,
    },
  });

  try {
    revalidatePath(`/apps/${app.slug}`);
  } catch {
    // ignore outside request cache context
  }

  return NextResponse.json({ screenshot }, { status: 201 });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const app = await prisma.app.findUnique({ where: { id } });
  if (!app) {
    return NextResponse.json({ error: "App not found" }, { status: 404 });
  }

  const parsed = screenshotReorderSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { orderedIds } = parsed.data;
  await prisma.$transaction(
    orderedIds.map((screenshotId, index) =>
      prisma.screenshot.updateMany({
        where: { id: screenshotId, appId: app.id },
        data: { sortOrder: index },
      })
    )
  );

  try {
    revalidatePath(`/apps/${app.slug}`);
  } catch {
    // ignore outside request cache context
  }

  return NextResponse.json({ ok: true });
}
