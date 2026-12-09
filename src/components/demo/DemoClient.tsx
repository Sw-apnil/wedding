"use client";

import React, { useState } from "react";
import Link from "next/link";
import { WeddingInviteEngine } from "@/components/invite/WeddingInviteEngine";
import { DEMO_CARD, DEMO_GUEST } from "@/lib/demo-data";
import { DEFAULT_THEME_ID, INVITE_THEMES } from "@/lib/themes";

export function DemoClient() {
  const [themeId, setThemeId] = useState<string>(DEFAULT_THEME_ID);

  return (
    <div className="relative min-h-screen">
      {/* Floating Theme Switcher + Build CTA */}
      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 rounded-2xl sm:rounded-full border border-[var(--skin-accent-gold)] bg-[var(--skin-bg-deep-dark)]/95 px-3 py-2 text-xs text-[var(--skin-bg-surface)] shadow-lg backdrop-blur-sm max-w-[95vw]">
        {INVITE_THEMES.map((t) => {
          const active = themeId === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setThemeId(t.id)}
              aria-pressed={active}
              className={`px-2.5 py-1 rounded-full font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? "bg-[var(--skin-accent-gold)] text-[var(--skin-text-dark)]"
                  : "text-[var(--skin-bg-surface)]/85 hover:bg-white/10"
              }`}
            >
              {t.name}
            </button>
          );
        })}
        <span className="opacity-40 hidden sm:inline" aria-hidden="true">
          |
        </span>
        <Link
          href="/build"
          className="font-semibold text-[var(--skin-accent-gold-light)] hover:underline px-2 py-1 whitespace-nowrap"
        >
          Build yours →
        </Link>
      </div>

      <WeddingInviteEngine
        key={themeId}
        card={{ ...DEMO_CARD, theme_id: themeId }}
        guest={DEMO_GUEST}
      />
    </div>
  );
}
