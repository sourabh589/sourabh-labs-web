import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { replySchema } from "@/lib/validations/schemas";
import { sendAdminReply } from "@/lib/email";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const parsed = replySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const msg = await prisma.message.findUnique({ where: { id } });
  if (!msg) return NextResponse.json({ error: "Message not found" }, { status: 404 });

  await sendAdminReply({
    to: msg.email,
    subject: msg.subject,
    replyText: parsed.data.replyText,
  });

  const updated = await prisma.message.update({
    where: { id },
    data: {
      isRead: true,
      isReplied: true,
      replyText: parsed.data.replyText,
      repliedAt: new Date(),
    },
  });

  return NextResponse.json({ message: updated });
}
