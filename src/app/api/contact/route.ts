import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactSchema } from "@/lib/validations/schemas";
import { enforceRateLimit } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { sendContactNotification } from "@/lib/email";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
  const rl = await enforceRateLimit("contact", ip);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Please wait a few minutes before sending another message." },
      { status: 429 }
    );
  }

  const parsed = contactSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please fill in all fields accurately and try again." },
      { status: 400 }
    );
  }

  const captcha = await verifyTurnstile(parsed.data.turnstileToken, ip);
  if (!captcha.ok) {
    return NextResponse.json(
      { error: captcha.reason || "Spam verification failed." },
      { status: 400 }
    );
  }

  const saved = await prisma.message.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      body: parsed.data.body,
    },
  });

  await sendContactNotification(parsed.data).catch((err) => {
    console.error("Email notification failed:", err);
  });

  return NextResponse.json({ id: saved.id, ok: true }, { status: 201 });
}
