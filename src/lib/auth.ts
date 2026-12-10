import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import argon2 from "argon2";
import { authenticator } from "otplib";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { decryptSecret } from "@/lib/crypto";

class TwoFactorRequiredError extends CredentialsSignin {
  code = "2FA_REQUIRED";
}

class TooManyAttemptsError extends CredentialsSignin {
  code = "TOO_MANY_ATTEMPTS";
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  totpCode: z.string().optional(),
});

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000; // 5 minutes
export const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 12,
    updateAge: 60 * 5,
  },
  pages: {
    signIn: "/admin/login",
  },
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === "production"
          ? "__Secure-sourabhlabs.session"
          : "sourabhlabs.session",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        totpCode: { label: "2FA Code", type: "text" },
      },
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email.toLowerCase() },
        });
        if (!user || user.role !== "ADMIN") return null;

        if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
          throw new TooManyAttemptsError();
        }

        const validPassword = await argon2.verify(
          user.passwordHash,
          parsed.data.password
        );

        if (!validPassword) {
          const nextFailed = user.failedLoginCount + 1;
          const shouldLock = nextFailed >= MAX_FAILED_ATTEMPTS;
          await prisma.user.update({
            where: { id: user.id },
            data: {
              failedLoginCount: shouldLock ? 0 : nextFailed,
              lockedUntil: shouldLock ? new Date(Date.now() + LOCKOUT_MS) : null,
            },
          });
          if (shouldLock) {
            throw new TooManyAttemptsError();
          }
          return null;
        }

        if (user.twoFactorEnabled && user.twoFactorSecret) {
          const code = parsed.data.totpCode?.trim();
          if (!code || code === "undefined") {
            throw new TwoFactorRequiredError();
          }
          const secret = decryptSecret(user.twoFactorSecret);
          const validTotp = authenticator.verify({ token: code, secret });
          if (!validTotp) {
            const nextFailed = user.failedLoginCount + 1;
            const shouldLock = nextFailed >= MAX_FAILED_ATTEMPTS;
            await prisma.user.update({
              where: { id: user.id },
              data: {
                failedLoginCount: shouldLock ? 0 : nextFailed,
                lockedUntil: shouldLock ? new Date(Date.now() + LOCKOUT_MS) : null,
              },
            });
            if (shouldLock) {
              throw new TooManyAttemptsError();
            }
            return null;
          }
        }

        if (user.failedLoginCount > 0 || user.lockedUntil) {
          await prisma.user.update({
            where: { id: user.id },
            data: { failedLoginCount: 0, lockedUntil: null },
          });
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      const now = Date.now();
      if (user) {
        token.id = user.id;
        token.role = (user as { role: string }).role;
        token.lastActiveAt = now;
        token.expired = false;
        return token;
      }

      const lastActive =
        typeof token.lastActiveAt === "number" ? token.lastActiveAt : now;
      if (now - lastActive > INACTIVITY_TIMEOUT_MS) {
        token.expired = true;
      } else {
        token.lastActiveAt = now;
        token.expired = false;
      }
      return token;
    },
    session({ session, token }) {
      if (token.expired) {
        (session as { expired?: boolean }).expired = true;
      }
      if (session.user) {
        session.user.id = token.id as string;
        (session.user as { role?: string }).role = token.role as string;
      }
      return session;
    },
  },
});

export async function requireAdmin() {
  const session = await auth();
  const isExpired = Boolean((session as { expired?: boolean } | null)?.expired);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || role !== "ADMIN" || isExpired) {
    return null;
  }
  return session;
}

export async function requireAdminOrRedirect() {
  const session = await requireAdmin();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}
