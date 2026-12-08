"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import {
  BorderBand,
  FiligreeCorner,
  RotatingMedallion,
  TiledPatternBg,
} from "@/components/skin/DecorativeLayer";
import { ThemeMotif } from "@/components/skin/HinduMotifs";
import type { OpenerComponentProps } from "./types";

export function GateOpener({
  blessing,
  tapPrompt,
  tapSub,
  motif,
  pattern,
  medallion,
  overlayPos,
  reducedMotion,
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
      scale: 0.75,
      opacity: 0,
      duration: 0.3,
      ease: "power2.in",
    })
      .to(
        leftRef.current,
        { xPercent: -102, duration: 0.85, ease: "power3.inOut" },
        "-=0.1"
      )
      .to(
        rightRef.current,
        { xPercent: 102, duration: 0.85, ease: "power3.inOut" },
        "<"
      );

    onReveal(tl);
  };

  return (
    <div className={`${overlayPos} z-30 flex items-center justify-center overflow-hidden`}>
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
        </div>
      </div>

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
        </div>
      </div>

      <BorderBand position="top" />
      <BorderBand position="bottom" />

      {/* Rotating code-generated mandala behind seal */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-10">
        <RotatingMedallion config={medallion} />
      </div>

      <button
        ref={sealRef}
        type="button"
        onClick={handleTap}
        className="relative z-20 max-w-[85%] flex flex-col items-center justify-center px-5 py-5 sm:px-8 sm:py-7 rounded-2xl border-2 cursor-pointer transition-transform active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--skin-accent-gold)]"
        style={{
          backgroundColor: "var(--skin-bg-deep-dark)",
          borderColor: "var(--skin-accent-gold)",
          color: "var(--skin-bg-surface)",
        }}
      >
        <p
          className="text-xs sm:text-base tracking-wide mb-2 sm:mb-3 text-center"
          style={{ color: "var(--skin-accent-gold-light)" }}
        >
          {blessing}
        </p>
        <ThemeMotif motif={motif} className="w-12 h-12 sm:w-16 sm:h-16 mb-2 sm:mb-3" />
        <span className="font-heading text-lg sm:text-2xl text-center leading-snug">
          {tapPrompt}
        </span>
        <span
          className="mt-1.5 sm:mt-2 text-[11px] sm:text-xs uppercase tracking-[0.2em]"
          style={{ color: "var(--skin-accent-gold)" }}
        >
          {tapSub}
        </span>
      </button>
    </div>
  );
}
