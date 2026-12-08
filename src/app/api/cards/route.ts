import { NextRequest, NextResponse } from "next/server";
import { createCardWithGuests } from "@/lib/db";
import { parseGuestListText } from "@/lib/guests";
import { getThemeById } from "@/lib/themes";
import type { InviteLanguage, WeddingEvent } from "@/lib/types";
import { validateGoogleMapsUrl } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      groom?: string;
      bride?: string;
      groom_family?: string;
      bride_family?: string;
      language?: string;
      theme_id?: string;
      events?: Partial<WeddingEvent>[];
      guestListText?: string;
    };

    const groom = (body.groom ?? "").trim();
    const bride = (body.bride ?? "").trim();
    const groom_family = (body.groom_family ?? "").trim();
    const bride_family = (body.bride_family ?? "").trim();
    const language: InviteLanguage = body.language === "en" ? "en" : "hi";
    const theme_id = getThemeById(body.theme_id).id;

    if (!groom || !bride || !groom_family || !bride_family) {
      return NextResponse.json(
        { error: "Groom, bride, and both family names are required." },
        { status: 400 }
      );
    }

    const rawEvents = Array.isArray(body.events) ? body.events : [];
    const events: WeddingEvent[] = [];

    for (const ev of rawEvents) {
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
        const validMap = validateGoogleMapsUrl(rawMap);
        if (!validMap) {
          return NextResponse.json(
            {
              error: `Invalid Google Maps URL for "${name}". Must use https:// and a Google Maps host (e.g. maps.google.com or maps.app.goo.gl).`,
            },
            { status: 400 }
          );
        }
        map_url = validMap;
      }

      events.push({ name, date, time, venue, map_url });
    }

    if (events.length === 0) {
      return NextResponse.json(
        { error: "Please add at least one wedding event." },
        { status: 400 }
      );
    }

    const parsed = parseGuestListText(body.guestListText ?? "");
    if (parsed.error) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    if (parsed.guests.length === 0) {
      return NextResponse.json(
        { error: "Please paste at least one guest name." },
        { status: 400 }
      );
    }

    const { card } = await createCardWithGuests({
      groom,
      bride,
      groom_family,
      bride_family,
      language,
      theme_id,
      events,
      guests: parsed.guests,
    });

    return NextResponse.json(
      {
        cardId: card.id,
        hostToken: card.host_token,
        guestCount: parsed.guests.length,
        duplicateCount: parsed.duplicateCount,
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create card";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
