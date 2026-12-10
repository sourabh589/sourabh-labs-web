import { NextRequest, NextResponse } from "next/server";
import { authenticator } from "otplib";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { encryptSecret, decryptSecret } from "@/lib/crypto";

const enableSchema = z.object({
  secret: z.string().min(16).max(128),
  code: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit code"),
});

const disableSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit code"),
});

export async function POST() {
  const session = await requireAdmin();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const secret = authenticator.generateSecret();
  const label = session.user.email || "admin@sourabhlabs.dev";
  const otpauthUrl = authenticator.keyuri(label, "Sourabh Labs", secret);

  return NextResponse.json({ secret, otpauthUrl });
}

export async function PUT(req: NextRequest) {
  const session = await requireAdmin();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = enableSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid secret or 6-digit code." }, { status: 400 });
  }

  const valid = authenticator.verify({
    token: parsed.data.code,
    secret: parsed.data.secret,
  });
  if (!valid) {
    return NextResponse.json(
      { error: "Verification code did not match. Check your authenticator clock and try again." },
      { status: 400 }
    );
  }

  const encrypted = encryptSecret(parsed.data.secret);
  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      twoFactorEnabled: true,
      twoFactorSecret: encrypted,
    },
  });

  return NextResponse.json({ enabled: true });
}

export async function DELETE(req: NextRequest) {
  const session = await requireAdmin();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = disableSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter your current 6-digit authenticator code." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
    return NextResponse.json({ error: "2FA is not currently enabled." }, { status: 400 });
  }

  const secret = decryptSecret(user.twoFactorSecret);
  const valid = authenticator.verify({ token: parsed.data.code, secret });
  if (!valid) {
    return NextResponse.json({ error: "Invalid authenticator code." }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      twoFactorEnabled: false,
      twoFactorSecret: null,
    },
  });

  return NextResponse.json({ enabled: false });
}
