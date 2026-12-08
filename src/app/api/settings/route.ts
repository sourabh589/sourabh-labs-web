import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { settingsSchema } from "@/lib/validations/schemas";

export async function GET() {
  const settings = await prisma.siteSetting.findUnique({ where: { id: "default" } });
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const parsed = settingsSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const settings = await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: { ...parsed.data, avatarUrl: parsed.data.avatarUrl || null },
    create: {
      id: "default",
      ...parsed.data,
      avatarUrl: parsed.data.avatarUrl || null,
    },
  });

  return NextResponse.json({ settings });
}
