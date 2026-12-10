import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  computeAdminSessionToken,
  getConfiguredAdminSecret,
  verifyAdminSecret,
} from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const expected = getConfiguredAdminSecret();
  if (!expected) {
    return NextResponse.json(
      { error: "Admin routes are disabled: ADMIN_SECRET is not configured (min 16 chars)." },
      { status: 503 }
    );
  }

  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local";

  const rl = checkRateLimit(`admin-login:${clientIp}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a minute." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSec) },
      }
    );
  }

  try {
    const body = (await req.json()) as { secret?: string };
    const provided = (body.secret ?? "").trim();

    if (!verifyAdminSecret(provided)) {
      return NextResponse.json({ error: "Invalid admin secret." }, { status: 401 });
    }

    const sessionToken = computeAdminSessionToken(expected);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production" && req.nextUrl.protocol === "https:",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 8, // 8 hours
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
