"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import {
  BorderBand,
  FiligreeCorner,
  TiledPatternBg,
} from "@/components/skin/DecorativeLayer";
import { ThemeMotif } from "@/components/skin/HinduMotifs";
import type { OpenerComponentProps } from "./types";

const SILK_FOLD_GRADIENT_LEFT =
  "linear-gradient(90deg, rgba(0,0,0,0.42) 0%, rgba(255,255,255,0.10) 11%, rgba(0,0,0,0.28) 22%, rgba(255,255,255,0.13) 35%, rgba(0,0,0,0.34) 48%, rgba(255,255,255,0.11) 62%, rgba(0,0,0,0.30) 75%, rgba(255,255,255,0.14) 88%, rgba(0,0,0,0.25) 100%)";

const SILK_FOLD_GRADIENT_RIGHT =
  "linear-gradient(270deg, rgba(0,0,0,0.42) 0%, rgba(255,255,255,0.10) 11%, rgba(0,0,0,0.28) 22%, rgba(255,255,255,0.13) 35%, rgba(0,0,0,0.34) 48%, rgba(255,255,255,0.11) 62%, rgba(0,0,0,0.30) 75%, rgba(255,255,255,0.14) 88%, rgba(0,0,0,0.25) 100%)";

export function CurtainOpener({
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
  const pelmetRef = useRef<HTMLDivElement>(null);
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
      // Depth: left and right curtains part at slightly different speeds
      .to(
        leftRef.current,
        {
          xPercent: -102,
          scaleX: 0.55,
          skewY: 2,
          transformOrigin: "left top",
          duration: 0.92,
          ease: "power3.inOut",
        },
        "-=0.1"
      )
      .to(
        rightRef.current,
        {
          xPercent: 102,
          scaleX: 0.55,
          skewY: -2,
          transformOrigin: "right top",
          duration: 1.15,
          ease: "power3.inOut",
        },
        "<"
      )
      .to(
        pelmetRef.current,
        {
          yPercent: -110,
          opacity: 0,
          duration: 0.65,
          ease: "power2.in",
        },
        "-=0.75"
      );

    onReveal(tl);
  };

  return (
    <div className={`${overlayPos} z-30 flex items-center justify-center overflow-hidden`}>
      {/* Left Silk Drape Curtain */}
      <div
        ref={leftRef}
        className="absolute inset-y-0 left-0 w-[52%]"
      >
        <div
          className="relative w-full h-full animate-curtain-sway overflow-hidden"
          style={{
            backgroundColor: "var(--skin-bg-deep)",
            backgroundImage: `${SILK_FOLD_GRADIENT_LEFT}, radial-gradient(circle at 80% 35%, rgba(255,255,255,0.12), transparent 60%)`,
          }}
        >
          <TiledPatternBg patternStyle={pattern.style} opacity={pattern.coverOpacity} />
          <FiligreeCorner className="w-12 h-12 sm:w-16 sm:h-16 absolute top-8 left-3" />
          <FiligreeCorner className="w-12 h-12 sm:w-16 sm:h-16 absolute bottom-6 left-3 -rotate-90" />
          {/* Gold Zari Inner Trim & Tieback Curve */}
          <svg
            viewBox="0 0 60 400"
            preserveAspectRatio="none"
            className="absolute top-0 right-0 h-full w-6 sm:w-8"
            aria-hidden="true"
          >
            <path
              d="M52 0 Q38 140 46 230 Q54 315 48 400"
              stroke="var(--skin-accent-gold)"
              strokeWidth="3"
              fill="none"
            />
            <path
              d="M44 0 Q30 140 38 230 Q46 315 40 400"
              stroke="var(--skin-accent-gold-light)"
              strokeWidth="1"
              strokeDasharray="4 4"
              fill="none"
              opacity="0.75"
            />
            <circle cx="46" cy="230" r="5" fill="var(--skin-accent-gold)" />
            <path d="M46 235 L42 254 M46 235 L46 256 M46 235 L50 254" stroke="var(--skin-accent-gold-light)" strokeWidth="1.5" />
          </svg>
        </div>
      </div>

      {/* Right Silk Drape Curtain */}
      <div
        ref={rightRef}
        className="absolute inset-y-0 right-0 w-[52%]"
      >
        <div
          className="relative w-full h-full animate-curtain-sway overflow-hidden"
          style={{
            backgroundColor: "var(--skin-bg-deep)",
            backgroundImage: `${SILK_FOLD_GRADIENT_RIGHT}, radial-gradient(circle at 20% 35%, rgba(255,255,255,0.12), transparent 60%)`,
          }}
        >
          <TiledPatternBg patternStyle={pattern.style} opacity={pattern.coverOpacity} />
          <FiligreeCorner className="w-12 h-12 sm:w-16 sm:h-16 absolute top-8 right-3 rotate-90" />
          <FiligreeCorner className="w-12 h-12 sm:w-16 sm:h-16 absolute bottom-6 right-3 rotate-180" />
          {/* Gold Zari Inner Trim & Tieback Curve */}
          <svg
            viewBox="0 0 60 400"
            preserveAspectRatio="none"
            className="absolute top-0 left-0 h-full w-6 sm:w-8"
            aria-hidden="true"
          >
            <path
              d="M8 0 Q22 140 14 230 Q6 315 12 400"
              stroke="var(--skin-accent-gold)"
              strokeWidth="3"
              fill="none"
            />
            <path
              d="M16 0 Q30 140 22 230 Q14 315 20 400"
              stroke="var(--skin-accent-gold-light)"
              strokeWidth="1"
              strokeDasharray="4 4"
              fill="none"
              opacity="0.75"
            />
            <circle cx="14" cy="230" r="5" fill="var(--skin-accent-gold)" />
            <path d="M14 235 L10 254 M14 235 L14 256 M14 235 L18 254" stroke="var(--skin-accent-gold-light)" strokeWidth="1.5" />
          </svg>
        </div>
      </div>

      {/* Scalloped Velvet Valance / Pelmet with Gold Fringe */}
      <div
        ref={pelmetRef}
        className="pointer-events-none absolute top-0 inset-x-0 z-10"
        aria-hidden="true"
      >
        <svg viewBox="0 0 600 54" preserveAspectRatio="none" className="w-full h-11 sm:h-14 drop-shadow-lg">
          <path
            d="M0 0 H600 V24 Q550 50 500 24 Q450 50 400 24 Q350 50 300 24 Q250 50 200 24 Q150 50 100 24 Q50 50 0 24 Z"
            fill="var(--skin-bg-deep-dark)"
          />
          <path
            d="M0 24 Q50 50 100 24 Q150 50 200 24 Q250 50 300 24 Q350 50 400 24 Q450 50 500 24 Q550 50 600 24"
            fill="none"
            stroke="var(--skin-accent-gold)"
            strokeWidth="3"
          />
        </svg>
      </div>

      <BorderBand position="bottom" />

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

      {/* Oval Tap-to-Open Seal */}
      <button
        ref={sealRef}
        type="button"
        onClick={handleTap}
        className="relative z-20 max-w-[84%] flex flex-col items-center justify-center px-6 py-6 sm:px-8 sm:py-7 rounded-full border-2 cursor-pointer transition-transform active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--skin-accent-gold)]"
        style={{
          backgroundColor: "var(--skin-bg-deep-dark)",
          borderColor: "var(--skin-accent-gold)",
          color: "var(--skin-bg-surface)",
        }}
      >
        <span
          className="pointer-events-none absolute inset-1.5 rounded-full border border-[var(--skin-accent-gold-light)] animate-seal-shimmer"
          aria-hidden="true"
        />
        <p
          className="text-xs sm:text-sm tracking-wide mb-2 text-center"
          style={{ color: "var(--skin-accent-gold-light)" }}
        >
          {blessing}
        </p>
        <ThemeMotif motif={motif} className="w-12 h-12 sm:w-14 sm:h-14 mb-2" />
        <span className="font-heading text-base sm:text-xl text-center leading-snug px-2">
          {tapPrompt}
        </span>
        <span
          className="mt-1.5 text-[11px] sm:text-xs uppercase tracking-[0.2em]"
          style={{ color: "var(--skin-accent-gold)" }}
        >
          {tapSub}
        </span>
      </button>
    </div>
  );
}
