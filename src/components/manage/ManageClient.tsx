"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { CardRecord, GuestRecord } from "@/lib/db";
import { buildWhatsAppShareUrl } from "@/lib/guests";
import { MAX_GUESTS_PER_CARD, type InviteLanguage, type WeddingEvent } from "@/lib/types";

declare global {
  interface Window {
    Razorpay?: new (options: {
      key: string;
      amount: number;
      currency: string;
      name: string;
      description: string;
      order_id: string;
      handler: () => void;
      theme?: { color?: string };
    }) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window !== "undefined" && window.Razorpay) {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

interface ManageClientProps {
  initialCard: CardRecord;
  initialGuests: GuestRecord[];
  priceDisplay: string;
  freePromoActive?: boolean;
}

export function ManageClient({
  initialCard,
  initialGuests,
  priceDisplay,
  freePromoActive = false,
}: ManageClientProps) {
  const router = useRouter();
  const [card, setCard] = useState<CardRecord>(initialCard);
  const [guests, setGuests] = useState<GuestRecord[]>(initialGuests);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [payState, setPayState] = useState<"idle" | "loading" | "waiting" | "error">("idle");
  const [payError, setPayError] = useState<string | null>(null);

  // Edit card state
  const [showEdit, setShowEdit] = useState(false);
  const [groom, setGroom] = useState(card.groom);
  const [bride, setBride] = useState(card.bride);
  const [groomFamily, setGroomFamily] = useState(card.groom_family);
  const [brideFamily, setBrideFamily] = useState(card.bride_family);
  const [language, setLanguage] = useState<InviteLanguage>(card.language);
  const [events, setEvents] = useState<WeddingEvent[]>(card.events);
  const [additionalGuestsText, setAdditionalGuestsText] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [editMsg, setEditMsg] = useState<string | null>(null);

  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => process.env.NEXT_PUBLIC_SITE_URL || ""
  );

  const stats = useMemo(() => {
    const opened = guests.filter((g) => Boolean(g.opened_at)).length;
    const yesGuests = guests.filter((g) => g.rsvp === "yes");
    const noGuests = guests.filter((g) => g.rsvp === "no");
    const totalHeads = yesGuests.reduce((acc, g) => acc + (g.head_count ?? 1), 0);
    return {
      total: guests.length,
      opened,
      yesCount: yesGuests.length,
      noCount: noGuests.length,
      totalHeads,
    };
  }, [guests]);

  const getGuestUrl = (slug: string) => `${origin}/c/${card.id}/${slug}`;

  const handleCopyOne = async (slug: string) => {
    if (!card.paid) return;
    await navigator.clipboard.writeText(getGuestUrl(slug));
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 1800);
  };

  const handleCopyAll = async () => {
    if (!card.paid) return;
    const lines = guests.map((g) => `${g.name},${getGuestUrl(g.slug)}`).join("\n");
    await navigator.clipboard.writeText(lines);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleUnlockPay = async () => {
    setPayState("loading");
    setPayError(null);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setPayError("Could not load Razorpay checkout. Please try again.");
        setPayState("error");
        return;
      }

      const res = await fetch("/api/pay/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostToken: card.host_token }),
      });
      const data = (await res.json()) as {
        orderId?: string;
        amount?: number;
        currency?: string;
        keyId?: string;
        error?: string;
      };

      if (!res.ok || !data.orderId || !data.keyId) {
        setPayError(data.error || "Failed to start payment.");
        setPayState("error");
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount ?? 100000,
        currency: data.currency ?? "INR",
        name: "Shubh Nimantran",
        description: `${card.groom} & ${card.bride} — Wedding Invite Unlock`,
        order_id: data.orderId,
        theme: { color: "#7A0F1B" },
        handler: () => {
          // Never trust browser callback to set paid; wait for webhook confirmation.
          setPayState("waiting");
          let attempts = 0;
          const timer = setInterval(() => {
            attempts += 1;
            router.refresh();
            if (attempts >= 8) {
              clearInterval(timer);
            }
          }, 2500);
        },
      });
      rzp.open();
      setPayState("idle");
    } catch {
      setPayError("Network error while starting payment.");
      setPayState("error");
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEdit(true);
    setEditMsg(null);
    try {
      const res = await fetch(`/api/cards/${card.host_token}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          groom,
          bride,
          groom_family: groomFamily,
          bride_family: brideFamily,
          language,
          events,
          additionalGuestsText,
        }),
      });
      const data = (await res.json()) as {
        card?: CardRecord;
        guests?: GuestRecord[];
        error?: string;
      };
      if (!res.ok || !data.card) {
        setEditMsg(data.error || "Failed to update card.");
      } else {
        setCard(data.card);
        if (data.guests) setGuests(data.guests);
        setAdditionalGuestsText("");
        setEditMsg("Saved changes!");
      }
    } catch {
      setEditMsg("Network error while saving.");
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--skin-bg-surface)] text-[var(--skin-text-dark)]">
      {/* Header */}
      <header className="bg-[var(--skin-bg-deep)] text-[var(--skin-bg-surface)] px-5 py-4 border-b border-[var(--skin-accent-gold)]/40">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link href="/" className="text-xs text-[var(--skin-accent-gold-light)] hover:underline">
              ← शुभ निमंत्रण
            </Link>
            <h1 className="font-heading text-xl sm:text-2xl">
              {card.groom} &amp; {card.bride} — Host Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full ${
                card.paid
                  ? "bg-emerald-600 text-white"
                  : "bg-amber-300 text-[var(--skin-text-dark)]"
              }`}
            >
              {card.paid
                ? freePromoActive
                  ? "FREE TILL 15 DEC 2026 • LIVE"
                  : "PAID • LINKS LIVE"
                : "PREVIEW MODE (UNPAID)"}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
        {/* Bookmark warning */}
        <div className="rounded-xl border border-[var(--skin-accent-gold)] bg-[var(--skin-bg-card)] px-4 py-3 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Save this page URL!</strong> There is no login — this secret link is your only way to manage guests &amp; RSVPs.
          </span>
          <button
            type="button"
            onClick={() => setShowEdit((v) => !v)}
            className="font-semibold text-[var(--skin-bg-deep)] underline cursor-pointer"
          >
            {showEdit ? "Close Editor" : "Edit Card / Add Guests"}
          </button>
        </div>

        {/* Free Promo Banner */}
        {freePromoActive && (
          <div className="rounded-2xl border border-emerald-400 bg-emerald-50 px-5 py-4 flex flex-wrap items-center justify-between gap-2 text-sm text-emerald-950">
            <span>
              <strong>Launch Offer — Free till 15 Dec 2026:</strong> All {guests.length} personal guest links are unlocked with no watermark. Share them directly on WhatsApp!
            </span>
          </div>
        )}

        {/* Paywall Banner */}
        {!card.paid && (
          <div className="rounded-2xl border-2 border-[var(--skin-bg-deep)] bg-amber-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-heading text-lg text-[var(--skin-bg-deep)]">
                Unlock All {guests.length} Personal Guest Links
              </h2>
              <p className="text-sm text-[var(--skin-text-muted)]">
                Guest links are currently disabled and preview cards carry a watermark. Pay {priceDisplay} once to remove the watermark and activate all WhatsApp links.
              </p>
            </div>
            <div id="paywall-cta-slot" className="shrink-0 flex flex-col items-end gap-1.5">
              <button
                type="button"
                disabled={payState === "loading" || payState === "waiting"}
                onClick={handleUnlockPay}
                className="px-6 py-3 rounded-xl font-semibold text-sm bg-[var(--skin-bg-deep)] text-[var(--skin-bg-surface)] hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                {payState === "loading"
                  ? "Opening Checkout..."
                  : payState === "waiting"
                    ? "Confirming Payment..."
                    : `Unlock for ${priceDisplay}`}
              </button>
              {payState === "waiting" && (
                <p className="text-xs text-amber-900">
                  Payment received! Waiting for webhook confirmation...
                </p>
              )}
              {payError && <p className="text-xs text-red-700">{payError}</p>}
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-[var(--skin-accent-gold)] bg-[var(--skin-bg-card)] p-4">
            <p className="text-xs text-[var(--skin-text-muted)]">Total Guests</p>
            <p className="font-heading text-2xl text-[var(--skin-bg-deep)]">
              {stats.total} <span className="text-xs font-body">/ {MAX_GUESTS_PER_CARD}</span>
            </p>
          </div>
          <div className="rounded-xl border border-[var(--skin-accent-gold)] bg-[var(--skin-bg-card)] p-4">
            <p className="text-xs text-[var(--skin-text-muted)]">Opened Card</p>
            <p className="font-heading text-2xl text-[var(--skin-bg-deep)]">{stats.opened}</p>
          </div>
          <div className="rounded-xl border border-[var(--skin-accent-gold)] bg-[var(--skin-bg-card)] p-4">
            <p className="text-xs text-[var(--skin-text-muted)]">Attending (Yes)</p>
            <p className="font-heading text-2xl text-emerald-800">
              {stats.yesCount}{" "}
              <span className="text-xs font-body">({stats.totalHeads} heads)</span>
            </p>
          </div>
          <div className="rounded-xl border border-[var(--skin-accent-gold)] bg-[var(--skin-bg-card)] p-4">
            <p className="text-xs text-[var(--skin-text-muted)]">Declined (No)</p>
            <p className="font-heading text-2xl text-[var(--skin-text-muted)]">{stats.noCount}</p>
          </div>
        </section>

        {/* Collapsible Edit Form */}
        {showEdit && (
          <form
            onSubmit={handleSaveEdit}
            className="rounded-2xl border border-[var(--skin-accent-gold)] bg-[var(--skin-bg-card)] p-5 space-y-4"
          >
            <h2 className="font-heading text-lg text-[var(--skin-bg-deep)]">
              Edit Card Details &amp; Add More Guests
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <label className="space-y-1">
                <span className="font-semibold">Groom</span>
                <input
                  type="text"
                  required
                  value={groom}
                  onChange={(e) => setGroom(e.target.value)}
                  className="w-full rounded-lg border border-[var(--skin-accent-gold)] bg-white px-3 py-1.5"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Bride</span>
                <input
                  type="text"
                  required
                  value={bride}
                  onChange={(e) => setBride(e.target.value)}
                  className="w-full rounded-lg border border-[var(--skin-accent-gold)] bg-white px-3 py-1.5"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Groom&apos;s Family</span>
                <input
                  type="text"
                  required
                  value={groomFamily}
                  onChange={(e) => setGroomFamily(e.target.value)}
                  className="w-full rounded-lg border border-[var(--skin-accent-gold)] bg-white px-3 py-1.5"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Bride&apos;s Family</span>
                <input
                  type="text"
                  required
                  value={brideFamily}
                  onChange={(e) => setBrideFamily(e.target.value)}
                  className="w-full rounded-lg border border-[var(--skin-accent-gold)] bg-white px-3 py-1.5"
                />
              </label>
            </div>

            <div className="flex items-center gap-4 text-sm">
              <span className="font-semibold">Default Language:</span>
              <label className="inline-flex items-center gap-1">
                <input
                  type="radio"
                  checked={language === "hi"}
                  onChange={() => setLanguage("hi")}
                />
                Hindi
              </label>
              <label className="inline-flex items-center gap-1">
                <input
                  type="radio"
                  checked={language === "en"}
                  onChange={() => setLanguage("en")}
                />
                English
              </label>
            </div>

            <div className="space-y-2">
              <span className="text-sm font-semibold">Events</span>
              {events.map((ev, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
                  <input
                    type="text"
                    value={ev.name}
                    onChange={(e) =>
                      setEvents((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item))
                      )
                    }
                    placeholder="Event"
                    className="rounded border border-[var(--skin-accent-gold)] bg-white px-2 py-1.5"
                  />
                  <input
                    type="text"
                    value={ev.date}
                    onChange={(e) =>
                      setEvents((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, date: e.target.value } : item))
                      )
                    }
                    placeholder="Date"
                    className="rounded border border-[var(--skin-accent-gold)] bg-white px-2 py-1.5"
                  />
                  <input
                    type="text"
                    value={ev.time}
                    onChange={(e) =>
                      setEvents((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, time: e.target.value } : item))
                      )
                    }
                    placeholder="Time"
                    className="rounded border border-[var(--skin-accent-gold)] bg-white px-2 py-1.5"
                  />
                  <input
                    type="text"
                    value={ev.venue}
                    onChange={(e) =>
                      setEvents((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, venue: e.target.value } : item))
                      )
                    }
                    placeholder="Venue"
                    className="rounded border border-[var(--skin-accent-gold)] bg-white px-2 py-1.5"
                  />
                  <input
                    type="url"
                    value={ev.map_url}
                    onChange={(e) =>
                      setEvents((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, map_url: e.target.value } : item))
                      )
                    }
                    placeholder="Google Maps HTTPS URL"
                    className="rounded border border-[var(--skin-accent-gold)] bg-white px-2 py-1.5"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-1 text-sm">
              <label htmlFor="add-guests" className="font-semibold">
                Add More Guests (optional, max {MAX_GUESTS_PER_CARD - guests.length} remaining)
              </label>
              <textarea
                id="add-guests"
                rows={3}
                value={additionalGuestsText}
                onChange={(e) => setAdditionalGuestsText(e.target.value)}
                placeholder={"Name, phone"}
                className="w-full rounded-lg border border-[var(--skin-accent-gold)] bg-white p-2.5 text-xs font-mono"
              />
            </div>

            {editMsg && <p className="text-xs font-semibold text-[var(--skin-bg-deep)]">{editMsg}</p>}

            <button
              type="submit"
              disabled={savingEdit}
              className="px-5 py-2 rounded-lg bg-[var(--skin-bg-deep)] text-[var(--skin-bg-surface)] text-sm font-semibold cursor-pointer"
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </button>
          </form>
        )}

        {/* Guest List Table */}
        <section className="rounded-2xl border border-[var(--skin-accent-gold)] bg-[var(--skin-bg-card)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--skin-accent-gold)]/40 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-lg text-[var(--skin-bg-deep)]">
              Guest Links ({guests.length})
            </h2>
            <button
              type="button"
              disabled={!card.paid}
              onClick={handleCopyAll}
              className="text-xs font-semibold px-4 py-2 rounded-lg bg-[var(--skin-bg-deep)] text-[var(--skin-bg-surface)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              {copiedAll ? "✓ Copied all (name,link)" : "Copy all links"}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--skin-bg-surface)] text-xs uppercase text-[var(--skin-text-muted)]">
                <tr>
                  <th className="px-4 py-3">Guest</th>
                  <th className="px-4 py-3">Opened</th>
                  <th className="px-4 py-3">RSVP</th>
                  <th className="px-4 py-3">Personal Link</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--skin-accent-gold)]/25">
                {guests.map((g) => {
                  const url = getGuestUrl(g.slug);
                  const waUrl = buildWhatsAppShareUrl({
                    guestName: g.name,
                    phone: g.phone,
                    groom: card.groom,
                    bride: card.bride,
                    inviterFamily: card.groom_family,
                    inviteUrl: url,
                  });

                  return (
                    <tr key={g.id} className="hover:bg-[var(--skin-bg-surface)]/40">
                      <td className="px-4 py-3">
                        <div className="font-semibold">{g.name}</div>
                        {g.phone && (
                          <div className="text-xs text-[var(--skin-text-muted)]">{g.phone}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {g.opened_at ? (
                          <span className="text-emerald-700 font-semibold">Opened</span>
                        ) : (
                          <span className="text-[var(--skin-text-muted)]">Not yet</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {g.rsvp === "yes" ? (
                          <span className="font-semibold text-emerald-800">
                            Yes ({g.head_count ?? 1})
                          </span>
                        ) : g.rsvp === "no" ? (
                          <span className="font-semibold text-red-700">No</span>
                        ) : (
                          <span className="text-[var(--skin-text-muted)]">Pending</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs font-mono max-w-[220px] truncate">
                        {card.paid ? (
                          <a
                            href={`/c/${card.id}/${g.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[var(--skin-bg-deep)] underline"
                          >
                            /c/.../{g.slug}
                          </a>
                        ) : (
                          <span className="opacity-45 select-none">/c/.../{g.slug} (locked)</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          disabled={!card.paid}
                          onClick={() => handleCopyOne(g.slug)}
                          className="text-xs font-semibold px-2.5 py-1.5 rounded border border-[var(--skin-accent-gold)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                        >
                          {copiedSlug === g.slug ? "Copied!" : "Copy"}
                        </button>
                        {card.paid ? (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block text-xs font-semibold px-3 py-1.5 rounded bg-emerald-700 text-white hover:bg-emerald-800"
                          >
                            Send on WhatsApp
                          </a>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="text-xs font-semibold px-3 py-1.5 rounded bg-emerald-700 text-white opacity-40 cursor-not-allowed"
                          >
                            Send on WhatsApp
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
