"use client";

import React, { useMemo, useRef } from "react";
import gsap from "gsap";
import {
  BorderBand,
  FiligreeCorner,
  TiledPatternBg,
} from "@/components/skin/DecorativeLayer";
import { ThemeMotif } from "@/components/skin/HinduMotifs";
import { generateMandalaGeometry } from "@/lib/svg-generators";
import type { OpenerComponentProps } from "./types";

function CarvedDoorMedallion() {
  const geo = useMemo(
    () =>
      generateMandalaGeometry({
        style: "mandala",
        petalCount: 8,
        rings: 2,
        radius: 64,
      }),
    []
  );

  return (
    <svg
      viewBox="0 0 128 128"
      className="w-24 h-24 sm:w-36 sm:h-36 opacity-35"
      fill="none"
      aria-hidden="true"
    >
      {geo.rings.map((r, i) => (
        <circle
          key={i}
          cx={64}
          cy={64}
          r={r.r}
          stroke="var(--skin-accent-gold)"
          strokeWidth={r.strokeWidth}
          strokeDasharray={r.dashed ? "3 3" : undefined}
        />
      ))}
      {geo.petals.map((p, i) => (
        <path
          key={i}
          d={p.d}
          transform={`rotate(${p.rotation} 64 64)`}
          stroke="var(--skin-accent-gold-light)"
          strokeWidth="1.2"
        />
      ))}
      <circle cx={64} cy={64} r={7} stroke="var(--skin-accent-gold)" strokeWidth="1.4" />
    </svg>
  );
}

export function GateOpener({
  blessing,
  tapPrompt,
  tapSub,
  motif,
  pattern,
  overlayPos,
  reducedMotion,
  watermark = false,
  onReveal,
  onComplete,
}: OpenerComponentProps) {
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLButtonElement>(null);
  const busyRef = useRef(false);

  const handleTap = () => {
    if (busyRef.current) return;
    busyRef.current = true;
    if (reducedMotion) {
      onComplete();
      return;
    }

    const tl = gsap.timeline({ onComplete });
    tl.to(sealRef.current, {
      scale: 0.78,
      opacity: 0,
      duration: 0.3,
      ease: "power2.in",
    })
      // Depth: two door halves move at slightly different speeds
      .to(
        leftRef.current,
        { xPercent: -102, duration: 0.9, ease: "power3.inOut" },
        "-=0.1"
      )
      .to(
        rightRef.current,
        { xPercent: 102, duration: 1.12, ease: "power3.inOut" },
        "<"
      );

    onReveal(tl);
  };

  return (
    <div className={`${overlayPos} z-30 flex items-center justify-center overflow-hidden`}>
      {/* Left Door */}
      <div
        ref={leftRef}
        className="absolute inset-y-0 left-0 w-1/2 border-r-2 flex items-center justify-end pr-3 sm:pr-6 overflow-hidden"
        style={{
          backgroundColor: "var(--skin-bg-deep)",
          borderColor: "var(--skin-accent-gold)",
        }}
      >
        <TiledPatternBg patternStyle={pattern.style} opacity={pattern.coverOpacity} />
        <div className="relative z-10 h-[86%] w-[88%] border border-[var(--skin-accent-gold)]/55 rounded-l-2xl flex items-center justify-center">
          <FiligreeCorner className="w-12 h-12 sm:w-16 sm:h-16 absolute top-2 left-2" />
          <FiligreeCorner className="w-12 h-12 sm:w-16 sm:h-16 absolute bottom-2 left-2 -rotate-90" />
          <CarvedDoorMedallion />
        </div>
      </div>

      {/* Right Door */}
      <div
        ref={rightRef}
        className="absolute inset-y-0 right-0 w-1/2 border-l-2 flex items-center justify-start pl-3 sm:pl-6 overflow-hidden"
        style={{
          backgroundColor: "var(--skin-bg-deep)",
          borderColor: "var(--skin-accent-gold)",
        }}
      >
        <TiledPatternBg patternStyle={pattern.style} opacity={pattern.coverOpacity} />
        <div className="relative z-10 h-[86%] w-[88%] border border-[var(--skin-accent-gold)]/55 rounded-r-2xl flex items-center justify-center">
          <FiligreeCorner className="w-12 h-12 sm:w-16 sm:h-16 absolute top-2 right-2 rotate-90" />
          <FiligreeCorner className="w-12 h-12 sm:w-16 sm:h-16 absolute bottom-2 right-2 rotate-180" />
          <CarvedDoorMedallion />
        </div>
      </div>

      <BorderBand position="top" />
      <BorderBand position="bottom" />

      {/* Cover Watermark (strong over doors, behind seal so Hindi text stays legible) */}
      {watermark && (
        <div
          className="pointer-events-none absolute inset-0 z-[15] flex items-center justify-center overflow-hidden select-none"
          aria-hidden="true"
        >
          <div className="rotate-[-32deg] text-[var(--skin-accent-gold)]/22 font-heading text-4xl sm:text-6xl tracking-[0.25em] font-bold whitespace-nowrap border-4 border-[var(--skin-accent-gold)]/22 px-8 py-3">
            PREVIEW • PREVIEW
          </div>
        </div>
      )}

      {/* Arched Jharokha Seal */}
      <button
        ref={sealRef}
        type="button"
        onClick={handleTap}
        className="relative z-20 w-[260px] sm:w-[320px] pt-10 pb-6 px-6 sm:pt-12 sm:pb-7 sm:px-8 flex flex-col items-center justify-center cursor-pointer transition-transform active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--skin-accent-gold)]"
        style={{ color: "var(--skin-bg-surface)" }}
      >
        {/* Jharokha arch SVG shape */}
        <svg
          viewBox="0 0 320 260"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          <path
            d="M12 248 V78 C12 58 40 52 58 38 C76 24 110 14 160 6 C210 14 244 24 262 38 C280 52 308 58 308 78 V248 Z"
            fill="var(--skin-bg-deep-dark)"
            stroke="var(--skin-accent-gold)"
            strokeWidth="2.5"
          />
          <path
            d="M19 241 V82 C19 64 46 58 62 45 C78 32 114 22 160 15 C206 22 242 32 258 45 C274 58 301 64 301 82 V241 Z"
            fill="none"
            stroke="var(--skin-accent-gold-light)"
            strokeWidth="1.2"
            className="animate-seal-shimmer"
          />
        </svg>

        <p
          className="relative z-10 text-xs sm:text-sm tracking-wide mb-2 text-center"
          style={{ color: "var(--skin-accent-gold-light)" }}
        >
          {blessing}
        </p>
        <div className="relative z-10">
          <ThemeMotif motif={motif} className="w-12 h-12 sm:w-14 sm:h-14 mb-2" />
        </div>
        <span className="relative z-10 font-heading text-lg sm:text-xl text-center leading-snug">
          {tapPrompt}
        </span>
        <span
          className="relative z-10 mt-1.5 text-[11px] sm:text-xs uppercase tracking-[0.2em]"
          style={{ color: "var(--skin-accent-gold)" }}
        >
          {tapSub}
        </span>
      </button>
    </div>
  );
}
