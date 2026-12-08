import { NextRequest, NextResponse } from "next/server";
import { getConfiguredAdminSecret, isAdminAuthenticated } from "@/lib/admin-auth";
import { adminSetCardPaid, listAllCardsForAdmin } from "@/lib/db";

export async function GET(req: NextRequest) {
  if (!getConfiguredAdminSecret()) {
    return NextResponse.json(
      { error: "Admin routes are disabled: ADMIN_SECRET is not configured." },
      { status: 503 }
    );
  }

  const authed = await isAdminAuthenticated(req.headers.get("authorization"));
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cards = await listAllCardsForAdmin();
  return NextResponse.json({ cards });
}

export async function POST(req: NextRequest) {
  if (!getConfiguredAdminSecret()) {
    return NextResponse.json(
      { error: "Admin routes are disabled: ADMIN_SECRET is not configured." },
      { status: 503 }
    );
  }

  const authed = await isAdminAuthenticated(req.headers.get("authorization"));
  if (!authed) {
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
