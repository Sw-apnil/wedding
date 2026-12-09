"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { WeddingInviteEngine } from "@/components/invite/WeddingInviteEngine";
import { parseGuestListText } from "@/lib/guests";
import { FREE_PROMO_LABEL, isFreeLaunchActive } from "@/lib/promo";
import { DEFAULT_THEME_ID, INVITE_THEMES } from "@/lib/themes";
import { MAX_GUESTS_PER_CARD, type InviteLanguage, type WeddingCardData, type WeddingEvent } from "@/lib/types";

const DEFAULT_EVENTS: WeddingEvent[] = [
  {
    name: "हल्दी एवं मेहंदी (Haldi & Mehendi)",
    date: "14 Feb 2027",
    time: "11:00 AM",
    venue: "निवास स्थान लॉन, जयपुर",
    map_url: "https://maps.google.com/?q=Jaipur",
  },
  {
    name: "शुभ विवाह एवं प्रीतिभोज (Wedding & Reception)",
    date: "15 Feb 2027",
    time: "7:30 PM",
    venue: "हेरिटेज पैलेस गार्डन, जयपुर",
    map_url: "https://maps.google.com/?q=Amer+Road+Jaipur",
  },
];

export function CardBuilder() {
  const router = useRouter();
  const [groom, setGroom] = useState("आदित्य शर्मा");
  const [bride, setBride] = useState("अनन्या वर्मा");
  const [groomFamily, setGroomFamily] = useState("श्रीमती मीरा एवं श्री राजेश शर्मा परिवार");
  const [brideFamily, setBrideFamily] = useState("श्रीमती कविता एवं श्री सुरेश वर्मा परिवार");
  const [language, setLanguage] = useState<InviteLanguage>("hi");
  const [themeId, setThemeId] = useState<string>(DEFAULT_THEME_ID);
  const [events, setEvents] = useState<WeddingEvent[]>(DEFAULT_EVENTS);
  const [guestListText, setGuestListText] = useState(
    "राजीव गुप्ता, 9876543210\nसुनीता अग्रवाल, 9811122233\nडॉ. अशोक मेहता"
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMobilePreview, setShowMobilePreview] = useState(false);

  const freeActive = isFreeLaunchActive();
  const parsedGuests = useMemo(() => parseGuestListText(guestListText), [guestListText]);

  const previewCard: WeddingCardData = useMemo(
    () => ({
      id: "preview",
      groom: groom || "Groom Name",
      bride: bride || "Bride Name",
      groom_family: groomFamily || "Groom Family",
      bride_family: brideFamily || "Bride Family",
      language,
      theme_id: themeId,
      events,
      paid: freeActive,
    }),
    [groom, bride, groomFamily, brideFamily, language, themeId, events, freeActive]
  );

  const previewGuest = useMemo(
    () => ({
      slug: "preview",
      name: parsedGuests.guests[0]?.name || "राजीव गुप्ता",
      rsvp: null,
      head_count: null,
    }),
    [parsedGuests.guests]
  );

  const updateEvent = (index: number, field: keyof WeddingEvent, value: string) => {
    setEvents((prev) =>
      prev.map((ev, i) => (i === index ? { ...ev, [field]: value } : ev))
    );
  };

  const addEvent = () => {
    setEvents((prev) => [
      ...prev,
      { name: "", date: "", time: "", venue: "", map_url: "" },
    ]);
  };

  const removeEvent = (index: number) => {
    setEvents((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (parsedGuests.error) {
      setError(parsedGuests.error);
      return;
    }
    if (parsedGuests.guests.length === 0) {
      setError("Please add at least one guest.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          groom,
          bride,
          groom_family: groomFamily,
          bride_family: brideFamily,
          language,
          theme_id: themeId,
          events,
          guestListText,
        }),
      });
      const data = (await res.json()) as {
        hostToken?: string;
        error?: string;
      };
      if (!res.ok || !data.hostToken) {
        setError(data.error || "Could not create card.");
        setSubmitting(false);
        return;
      }
      router.push(`/manage/${data.hostToken}`);
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--skin-bg-surface)] text-[var(--skin-text-dark)]">
      {/* Top Bar */}
      <header className="border-b border-[var(--skin-accent-gold)]/40 bg-[var(--skin-bg-deep)] text-[var(--skin-bg-surface)] px-5 py-4 flex items-center justify-between">
        <Link href="/" className="font-heading text-lg text-[var(--skin-accent-gold-light)]">
          ← शुभ निमंत्रण
        </Link>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowMobilePreview((v) => !v)}
            className="lg:hidden text-xs font-semibold px-3 py-1.5 rounded-lg border border-[var(--skin-accent-gold)] text-[var(--skin-bg-surface)]"
          >
            {showMobilePreview ? "Edit Form" : "Live Preview"}
          </button>
          <span className="text-xs opacity-90 hidden sm:inline">
            {freeActive
              ? `${FREE_PROMO_LABEL} • All guest links unlocked`
              : "Free Watermarked Preview • ₹1,000 to unlock links"}
          </span>
        </div>
      </header>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 sm:p-6">
        {/* Form Column */}
        <form
          onSubmit={handleSubmit}
          className={`lg:col-span-6 space-y-6 bg-[var(--skin-bg-card)] border border-[var(--skin-accent-gold)]/60 rounded-2xl p-5 sm:p-7 shadow-sm ${
            showMobilePreview ? "hidden lg:block" : "block"
          }`}
        >
          <div>
            <h1 className="font-heading text-2xl text-[var(--skin-bg-deep)]">
              Build Your Wedding Invite
            </h1>
            <p className="text-xs text-[var(--skin-text-muted)] mt-1">
              Fill in couple details, events, and paste up to {MAX_GUESTS_PER_CARD} guests.
            </p>
          </div>

          {/* Template / Theme Picker */}
          <div className="space-y-2.5">
            <span className="block font-heading text-lg text-[var(--skin-bg-deep)]">
              Choose Template ({INVITE_THEMES.length} Themes)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {INVITE_THEMES.map((t) => {
                const selected = themeId === t.id;
                return (
                  <div
                    key={t.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setThemeId(t.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setThemeId(t.id);
                      }
                    }}
                    aria-pressed={selected}
                    className={`rounded-xl border-2 p-2.5 text-left transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--skin-bg-deep)] ${
                      selected
                        ? "border-[var(--skin-bg-deep)] ring-2 ring-[var(--skin-accent-gold)] bg-white shadow-sm"
                        : "border-[var(--skin-accent-gold)]/50 bg-white/70 hover:border-[var(--skin-accent-gold)]"
                    }`}
                  >
                    {/* Scaled-down real cover thumbnail */}
                    <div
                      className="h-28 rounded-lg border mb-2 relative overflow-hidden pointer-events-none"
                      aria-hidden="true"
                      style={{
                        backgroundColor: t.palette.bgDeep,
                        borderColor: t.palette.accent,
                      }}
                    >
                      <div
                        className="absolute top-0 left-1/2 w-[420px] origin-top"
                        style={{ transform: "translateX(-50%) scale(0.24)" }}
                      >
                        <WeddingInviteEngine
                          card={{ ...previewCard, theme_id: t.id }}
                          guest={previewGuest}
                          contained={true}
                          watermark={false}
                        />
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-[var(--skin-text-dark)]">
                      {t.name}
                    </div>
                    <div className="text-[11px] text-[var(--skin-text-muted)] leading-tight">
                      {t.tagline}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Couple & Families */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1 text-sm">
              <span className="font-semibold">Groom Name</span>
              <input
                type="text"
                required
                value={groom}
                onChange={(e) => setGroom(e.target.value)}
                className="w-full rounded-lg border border-[var(--skin-accent-gold)] bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-semibold">Bride Name</span>
              <input
                type="text"
                required
                value={bride}
                onChange={(e) => setBride(e.target.value)}
                className="w-full rounded-lg border border-[var(--skin-accent-gold)] bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="block space-y-1 text-sm sm:col-span-2">
              <span className="font-semibold">Groom&apos;s Family</span>
              <input
                type="text"
                required
                value={groomFamily}
                onChange={(e) => setGroomFamily(e.target.value)}
                className="w-full rounded-lg border border-[var(--skin-accent-gold)] bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="block space-y-1 text-sm sm:col-span-2">
              <span className="font-semibold">Bride&apos;s Family</span>
              <input
                type="text"
                required
                value={brideFamily}
                onChange={(e) => setBrideFamily(e.target.value)}
                className="w-full rounded-lg border border-[var(--skin-accent-gold)] bg-white px-3 py-2 text-sm"
              />
            </label>
          </div>

          {/* Default Language */}
          <div className="flex items-center gap-4 text-sm">
            <span className="font-semibold">Default Card Language:</span>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="language"
                checked={language === "hi"}
                onChange={() => setLanguage("hi")}
              />
              <span>Hindi (हिन्दी)</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="language"
                checked={language === "en"}
                onChange={() => setLanguage("en")}
              />
              <span>English</span>
            </label>
          </div>

          {/* Events */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg text-[var(--skin-bg-deep)]">
                Events ({events.length})
              </h2>
              <button
                type="button"
                onClick={addEvent}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-[var(--skin-bg-deep)] text-[var(--skin-bg-deep)] hover:bg-[var(--skin-bg-surface)] cursor-pointer"
              >
                + Add Event
              </button>
            </div>

            {events.map((ev, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[var(--skin-accent-gold)]/70 bg-[var(--skin-bg-surface)]/50 p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--skin-text-muted)]">
                    Event {idx + 1}
                  </span>
                  {events.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeEvent(idx)}
                      className="text-xs text-red-700 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  required
                  placeholder="Event name (e.g. Haldi, Sangeet, Wedding)"
                  value={ev.name}
                  onChange={(e) => updateEvent(idx, "name", e.target.value)}
                  className="w-full rounded-lg border border-[var(--skin-accent-gold)] bg-white px-3 py-1.5 text-sm"
                />

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Date (e.g. 15 Feb 2027)"
                    value={ev.date}
                    onChange={(e) => updateEvent(idx, "date", e.target.value)}
                    className="w-full rounded-lg border border-[var(--skin-accent-gold)] bg-white px-3 py-1.5 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Time (e.g. 7:30 PM)"
                    value={ev.time}
                    onChange={(e) => updateEvent(idx, "time", e.target.value)}
                    className="w-full rounded-lg border border-[var(--skin-accent-gold)] bg-white px-3 py-1.5 text-sm"
                  />
                </div>

                <input
                  type="text"
                  required
                  placeholder="Venue address"
                  value={ev.venue}
                  onChange={(e) => updateEvent(idx, "venue", e.target.value)}
                  className="w-full rounded-lg border border-[var(--skin-accent-gold)] bg-white px-3 py-1.5 text-sm"
                />

                <input
                  type="url"
                  placeholder="Google Maps HTTPS link (optional, e.g. https://maps.google.com/?q=...)"
                  value={ev.map_url}
                  onChange={(e) => updateEvent(idx, "map_url", e.target.value)}
                  className="w-full rounded-lg border border-[var(--skin-accent-gold)] bg-white px-3 py-1.5 text-sm"
                />
              </div>
            ))}
          </div>

          {/* Guest List Textarea */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="guest-list" className="font-heading text-lg text-[var(--skin-bg-deep)]">
                Guest List
              </label>
              <span
                className={`text-xs font-semibold ${
                  parsedGuests.error ? "text-red-700" : "text-[var(--skin-text-muted)]"
                }`}
              >
                {parsedGuests.error
                  ? `Over limit (max ${MAX_GUESTS_PER_CARD})`
                  : `${parsedGuests.guests.length} / ${MAX_GUESTS_PER_CARD} guests`}
                {parsedGuests.duplicateCount > 0
                  ? ` (${parsedGuests.duplicateCount} duplicates removed)`
                  : ""}
              </span>
            </div>
            <p className="text-xs text-[var(--skin-text-muted)]">
              One guest per line: <code>Name</code> or <code>Name, phone</code>
            </p>
            <textarea
              id="guest-list"
              rows={6}
              value={guestListText}
              onChange={(e) => setGuestListText(e.target.value)}
              placeholder={"राजीव गुप्ता, 9876543210\nसुनीता अग्रवाल"}
              className="w-full rounded-xl border border-[var(--skin-accent-gold)] bg-white p-3 text-sm font-mono"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 text-sm text-red-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || Boolean(parsedGuests.error)}
            className="w-full py-3.5 rounded-xl font-semibold text-base bg-[var(--skin-bg-deep)] text-[var(--skin-bg-surface)] hover:opacity-95 disabled:opacity-50 cursor-pointer"
          >
            {submitting
              ? "Generating Guest Links..."
              : `Generate ${parsedGuests.guests.length} Personal Links →`}
          </button>
        </form>

        {/* Live Preview Column */}
        <div
          className={`lg:col-span-6 ${
            showMobilePreview ? "block" : "hidden lg:block"
          }`}
        >
          <div className="sticky top-4 rounded-2xl overflow-hidden border-2 border-[var(--skin-accent-gold)] shadow-lg">
            <div className="bg-[var(--skin-bg-deep-dark)] text-[var(--skin-accent-gold-light)] text-xs px-4 py-2 flex items-center justify-between">
              <span>
                {freeActive ? "Live Preview" : "Live Watermarked Preview"} (First Guest:{" "}
                {previewGuest.name})
              </span>
              <span>Tap seal to test</span>
            </div>
            <div className="max-h-[82vh] overflow-y-auto">
              <WeddingInviteEngine
                key={`${themeId}-${language}`}
                card={previewCard}
                guest={previewGuest}
                watermark={!freeActive}
                contained={true}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
