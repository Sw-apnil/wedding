import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "shubh_admin_session";
const MIN_ADMIN_SECRET_LEN = 16;

export function getConfiguredAdminSecret(): string | null {
  const secret = process.env.ADMIN_SECRET?.trim();
  if (!secret || secret.length < MIN_ADMIN_SECRET_LEN) {
    return null;
  }
  return secret;
}

export function constantTimeEqual(aStr: string, bStr: string): boolean {
  const a = Buffer.from(aStr, "utf8");
  const b = Buffer.from(bStr, "utf8");
  if (a.length !== b.length) {
    // Perform a dummy comparison to avoid leaking length via timing
    crypto.timingSafeEqual(a, a);
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export function verifyAdminSecret(provided: string): boolean {
  const expected = getConfiguredAdminSecret();
  if (!expected || !provided) return false;
  return constantTimeEqual(provided, expected);
}

export function computeAdminSessionToken(secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update("shubh-admin-session-v1")
    .digest("hex");
}

export async function isAdminAuthenticated(authHeader?: string | null): Promise<boolean> {
  const expected = getConfiguredAdminSecret();
  if (!expected) return false;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (constantTimeEqual(token, expected)) {
      return true;
    }
  }

  const cookieStore = await cookies();
  const cookieVal = cookieStore.get(ADMIN_COOKIE_NAME)?.value ?? "";
  if (!cookieVal) return false;

  const expectedToken = computeAdminSessionToken(expected);
  return constantTimeEqual(cookieVal, expectedToken);
}
