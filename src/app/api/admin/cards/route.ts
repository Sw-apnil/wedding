import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { adminSetCardPaid } from "@/lib/db";

function isAuthorizedAdmin(provided: string, expected: string): boolean {
  if (!expected || !provided) return false;
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  const adminSecret = process.env.ADMIN_SECRET ?? "";
  const provided = req.headers.get("x-admin-secret") ?? "";

  if (!isAuthorizedAdmin(provided, adminSecret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { cardId?: string; paid?: boolean };
    const cardId = (body.cardId ?? "").trim();
    if (!cardId || typeof body.paid !== "boolean") {
      return NextResponse.json(
        { error: "cardId and boolean paid are required" },
        { status: 400 }
      );
    }

    const ok = await adminSetCardPaid(cardId, body.paid);
    if (!ok) {
      return NextResponse.json({ error: "Card not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, cardId, paid: body.paid });
  } catch {
    return NextResponse.json({ error: "Failed to update card" }, { status: 500 });
  }
}
