"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { CardWithCounts } from "@/lib/db";

interface AdminClientProps {
  initialCards: CardWithCounts[];
}

export function AdminClient({ initialCards }: AdminClientProps) {
  const router = useRouter();
  const [cards, setCards] = useState<CardWithCounts[]>(initialCards);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRefresh = async () => {
    setRefreshing(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/cards", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { cards?: CardWithCounts[] };
        if (data.cards) setCards(data.cards);
      } else {
        router.refresh();
      }
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  };

  const togglePaid = async (card: CardWithCounts) => {
    setBusyId(card.id);
    setError(null);
    const nextPaid = !card.paid;

    try {
      const res = await fetch("/api/admin/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardId: card.id, paid: nextPaid }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "Failed to update paid status");
      } else {
        setCards((prev) =>
          prev.map((c) => (c.id === card.id ? { ...c, paid: nextPaid } : c))
        );
      }
    } catch {
      setError("Network error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--skin-bg-surface)] text-[var(--skin-text-dark)] p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link href="/" className="text-xs text-[var(--skin-bg-deep)] hover:underline">
              ← Home
            </Link>
            <h1 className="font-heading text-2xl text-[var(--skin-bg-deep)]">
              Admin — All Wedding Cards ({cards.length})
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={refreshing}
              onClick={handleRefresh}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-[var(--skin-accent-gold)] bg-white cursor-pointer disabled:opacity-50"
            >
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-red-300 text-red-800 bg-white cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="rounded-2xl border border-[var(--skin-accent-gold)] bg-[var(--skin-bg-card)] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--skin-bg-surface)] text-xs uppercase text-[var(--skin-text-muted)]">
              <tr>
                <th className="px-4 py-3">Couple</th>
                <th className="px-4 py-3">Guests / Opened / Yes</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Override</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--skin-accent-gold)]/25">
              {cards.map((card) => (
                <tr key={card.id}>
                  <td className="px-4 py-3">
                    <div className="font-semibold">
                      {card.groom} &amp; {card.bride}
                    </div>
                    <div className="text-xs font-mono text-[var(--skin-text-muted)]">
                      {card.id}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {card.guest_count} guests • {card.opened_count} opened •{" "}
                    {card.rsvp_yes_count} yes
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {new Date(card.created_at).toLocaleDateString("en-IN")}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        card.paid
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {card.paid ? "PAID" : "UNPAID"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                    <Link
                      href={`/manage/${card.host_token}`}
                      className="text-xs underline text-[var(--skin-bg-deep)]"
                    >
                      Manage
                    </Link>
                    <button
                      type="button"
                      disabled={busyId === card.id}
                      onClick={() => togglePaid(card)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[var(--skin-bg-deep)] text-[var(--skin-bg-surface)] disabled:opacity-50 cursor-pointer"
                    >
                      {busyId === card.id
                        ? "Saving..."
                        : card.paid
                          ? "Set Unpaid"
                          : "Mark Paid"}
                    </button>
                  </td>
                </tr>
              ))}
              {cards.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-sm text-[var(--skin-text-muted)]"
                  >
                    No cards created yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
