import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  DEFAULT_PAGES,
  getAllEditablePages,
  type EditablePageSlug,
} from "@/lib/page-content";

const updateSchema = z.object({
  slug: z.enum(["about", "terms", "privacy"]),
  title: z.string().trim().min(2, "Title is required").max(160),
  subtitle: z.string().trim().max(240).optional().default(""),
  body: z.string().trim().min(10, "Content cannot be empty").max(50000),
});

const resetSchema = z.object({
  slug: z.enum(["about", "terms", "privacy"]),
});

function revalidateSlug(slug: EditablePageSlug) {
  revalidatePath(`/${slug}`);
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const pages = await getAllEditablePages();
  return NextResponse.json({ pages });
}

export async function PUT(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  const { slug, title, subtitle, body } = parsed.data;
  const saved = await prisma.pageContent.upsert({
    where: { slug },
    create: { slug, title, subtitle, body },
    update: { title, subtitle, body },
  });

  revalidateSlug(slug);

  return NextResponse.json({
    page: {
      slug,
      title: saved.title,
      subtitle: saved.subtitle ?? "",
      body: saved.body,
      updatedAt: saved.updatedAt.toISOString(),
      isCustomized: true,
    },
  });
}

export async function DELETE(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = resetSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid page slug" }, { status: 400 });
  }

  const { slug } = parsed.data;
  await prisma.pageContent.deleteMany({ where: { slug } });
  revalidateSlug(slug);

  return NextResponse.json({
    page: { ...DEFAULT_PAGES[slug], isCustomized: false },
  });
}
