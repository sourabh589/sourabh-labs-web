import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { deleteStoredObject, isR2Configured } from "@/lib/storage";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; screenshotId: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, screenshotId } = await params;
  const shot = await prisma.screenshot.findFirst({
    where: { id: screenshotId, appId: id },
    include: { app: { select: { slug: true } } },
  });

  if (!shot) {
    return NextResponse.json({ error: "Screenshot not found" }, { status: 404 });
  }

  if (!shot.storageKey.startsWith("inline:") && isR2Configured()) {
    try {
      await deleteStoredObject(shot.storageKey);
    } catch {
      // Proceed with DB removal even if remote object was already deleted.
    }
  }

  await prisma.screenshot.delete({ where: { id: shot.id } });

  try {
    revalidatePath(`/apps/${shot.app.slug}`);
  } catch {
    // ignore outside request cache context
  }

  return NextResponse.json({ ok: true });
}
