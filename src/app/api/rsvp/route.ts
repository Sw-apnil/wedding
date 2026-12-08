import { NextRequest, NextResponse } from "next/server";
import { updateGuestRsvp } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      slug?: string;
      rsvp?: string;
      head_count?: number;
    };

    const slug = (body.slug ?? "").trim();
    if (!slug || slug.length < 8) {
      return NextResponse.json({ error: "Invalid guest slug" }, { status: 400 });
    }

    const rl = checkRateLimit(`rsvp:${slug}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a moment." },
        {
          status: 429,
          headers: { "Retry-After": String(rl.retryAfterSec) },
        }
      );
    }

    const rsvp = body.rsvp === "yes" ? "yes" : body.rsvp === "no" ? "no" : null;
    if (!rsvp) {
      return NextResponse.json({ error: "RSVP must be 'yes' or 'no'" }, { status: 400 });
    }

    const rawCount = Number(body.head_count ?? 1);
    const headCount = Number.isFinite(rawCount)
      ? Math.min(10, Math.max(1, Math.round(rawCount)))
      : 1;

    const updated = await updateGuestRsvp(slug, rsvp, headCount);
    if (!updated) {
      return NextResponse.json({ error: "Guest not found" }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      rsvp: updated.rsvp,
      head_count: updated.head_count,
    });
  } catch {
    return NextResponse.json({ error: "Failed to save RSVP" }, { status: 500 });
  }
}
