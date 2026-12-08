import { NextRequest, NextResponse } from "next/server";
import { getCardByHostToken, setCardRazorpayOrder } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { hostToken?: string };
    const hostToken = (body.hostToken ?? "").trim();

    if (!hostToken) {
      return NextResponse.json({ error: "Missing hostToken" }, { status: 400 });
    }

    const rl = checkRateLimit(`pay-create:${hostToken}`, 5, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many payment attempts. Please wait a minute." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const found = await getCardByHostToken(hostToken);
    if (!found) {
      return NextResponse.json({ error: "Card not found" }, { status: 404 });
    }

    if (found.card.paid) {
      return NextResponse.json({ error: "Card is already paid" }, { status: 400 });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay credentials are not configured on the server." },
        { status: 503 }
      );
    }

    const amountPaise = Number(process.env.CARD_PRICE_PAISE || 100000);
    if (!Number.isFinite(amountPaise) || amountPaise <= 0) {
      return NextResponse.json({ error: "Invalid CARD_PRICE_PAISE" }, { status: 500 });
    }

    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: found.card.id.replace(/-/g, "").slice(0, 32),
        notes: {
          card_id: found.card.id,
        },
      }),
    });

    const rzpData = (await rzpRes.json()) as {
      id?: string;
      amount?: number;
      currency?: string;
      error?: { description?: string };
    };

    if (!rzpRes.ok || !rzpData.id) {
      return NextResponse.json(
        { error: rzpData.error?.description || "Failed to create Razorpay order" },
        { status: 502 }
      );
    }

    await setCardRazorpayOrder(found.card.id, rzpData.id);

    return NextResponse.json({
      orderId: rzpData.id,
      amount: rzpData.amount ?? amountPaise,
      currency: rzpData.currency ?? "INR",
      keyId,
      cardId: found.card.id,
    });
  } catch {
    return NextResponse.json({ error: "Failed to initiate payment" }, { status: 500 });
  }
}
