import { NextRequest, NextResponse } from "next/server";
import { handlers } from "@/lib/auth";
import { enforceRateLimit } from "@/lib/rate-limit";

export const { GET } = handlers;

export async function POST(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  if (pathname.endsWith("/callback/credentials")) {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
    const rl = await enforceRateLimit("login", ip);
    if (!rl.ok) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again in a few minutes." },
        { status: 429 }
      );
    }
  }
  return handlers.POST(req);
}
