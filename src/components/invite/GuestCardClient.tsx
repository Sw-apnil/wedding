"use client";

import React from "react";
import { WeddingInviteEngine } from "@/components/invite/WeddingInviteEngine";
import type { GuestInviteData, WeddingCardData } from "@/lib/types";

interface GuestCardClientProps {
  card: WeddingCardData;
  guest: GuestInviteData;
}

export function GuestCardClient({ card, guest }: GuestCardClientProps) {
  const handleRsvp = async (rsvp: "yes" | "no", headCount: number) => {
    const res = await fetch("/api/rsvp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: guest.slug,
        rsvp,
        head_count: headCount,
      }),
    });
    if (!res.ok) {
      throw new Error("Failed to save RSVP");
    }
  };

  return (
    <WeddingInviteEngine
      card={card}
      guest={guest}
      watermark={!card.paid}
      onRsvp={handleRsvp}
    />
  );
}
