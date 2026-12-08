import { NextRequest, NextResponse } from "next/server";
import { addGuestsToCard, getCardByHostToken, updateCardDetails } from "@/lib/db";
import { parseGuestListText } from "@/lib/guests";
import { getThemeById } from "@/lib/themes";
import type { InviteLanguage, WeddingEvent } from "@/lib/types";
import { validateGoogleMapsUrl } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ hostToken: string }> }
) {
  try {
    const { hostToken } = await context.params;
    const found = await getCardByHostToken(hostToken);
    if (!found) {
      return NextResponse.json({ error: "Card not found" }, { status: 404 });
    }

    const body = (await req.json()) as {
      groom?: string;
      bride?: string;
      groom_family?: string;
      bride_family?: string;
      language?: string;
      theme_id?: string;
      events?: Partial<WeddingEvent>[];
      additionalGuestsText?: string;
    };

    const groom = (body.groom ?? found.card.groom).trim();
    const bride = (body.bride ?? found.card.bride).trim();
    const groom_family = (body.groom_family ?? found.card.groom_family).trim();
    const bride_family = (body.bride_family ?? found.card.bride_family).trim();
    const language: InviteLanguage =
      body.language === "en" ? "en" : body.language === "hi" ? "hi" : found.card.language;
    const theme_id = body.theme_id ? getThemeById(body.theme_id).id : found.card.theme_id;

    if (!groom || !bride || !groom_family || !bride_family) {
      return NextResponse.json(
        { error: "Groom, bride, and family names cannot be empty." },
        { status: 400 }
      );
    }

    let events = found.card.events;
    if (Array.isArray(body.events)) {
      const nextEvents: WeddingEvent[] = [];
      for (const ev of body.events) {
        const name = (ev.name ?? "").trim();
        const date = (ev.date ?? "").trim();
        const time = (ev.time ?? "").trim();
        const venue = (ev.venue ?? "").trim();
        const rawMap = (ev.map_url ?? "").trim();
        if (!name || !date || !time || !venue) {
          return NextResponse.json(
            { error: "Each event must include name, date, time, and venue." },
            { status: 400 }
          );
        }
        let map_url = "";
        if (rawMap) {
          const valid = validateGoogleMapsUrl(rawMap);
          if (!valid) {
            return NextResponse.json(
              { error: `Invalid Google Maps URL for "${name}".` },
              { status: 400 }
            );
          }
          map_url = valid;
        }
        nextEvents.push({ name, date, time, venue, map_url });
      }
      events = nextEvents;
    }

    const updatedCard = await updateCardDetails(hostToken, {
      groom,
      bride,
      groom_family,
      bride_family,
      language,
      theme_id,
      events,
    });

    if (body.additionalGuestsText && body.additionalGuestsText.trim().length > 0) {
      const parsed = parseGuestListText(body.additionalGuestsText, found.guests.length);
      if (parsed.error) {
        return NextResponse.json({ error: parsed.error }, { status: 400 });
      }
      if (parsed.guests.length > 0) {
        await addGuestsToCard(hostToken, parsed.guests);
      }
    }

    const refreshed = await getCardByHostToken(hostToken);
    return NextResponse.json({
      card: updatedCard ?? refreshed?.card,
      guests: refreshed?.guests ?? [],
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update card";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
