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

const PETAL_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

export function LotusBloomOpener({
  blessing,
  tapPrompt,
  tapSub,
  motif,
  pattern,
  medallion,
  overlayPos,
  reducedMotion,
  watermark = false,
  onReveal,
  onComplete,
}: OpenerComponentProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const petalsRef = useRef<HTMLDivElement>(null);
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
      .to(
        petalsRef.current,
        {
          scale: 2.2,
          rotation: 24,
          opacity: 0,
          duration: 0.95,
          ease: "power3.out",
        },
        "-=0.1"
      )
      .to(
        backdropRef.current,
        {
          opacity: 0,
          duration: 0.55,
          ease: "power2.out",
        },
        "-=0.5"
      );

    onReveal(tl);
  };

  return (
    <div className={`${overlayPos} z-30 flex items-center justify-center overflow-hidden`}>
      <div
        ref={backdropRef}
        className="absolute inset-0 overflow-hidden"
        style={{
          backgroundColor: "var(--skin-bg-deep)",
        }}
      >
        <TiledPatternBg patternStyle={pattern.style} opacity={pattern.coverOpacity} />
        <FiligreeCorner className="w-14 h-14 sm:w-20 sm:h-20 absolute top-5 left-3" />
        <FiligreeCorner className="w-14 h-14 sm:w-20 sm:h-20 absolute top-5 right-3 rotate-90" />
        <FiligreeCorner className="w-14 h-14 sm:w-20 sm:h-20 absolute bottom-5 left-3 -rotate-90" />
        <FiligreeCorner className="w-14 h-14 sm:w-20 sm:h-20 absolute bottom-5 right-3 rotate-180" />
      </div>

      <BorderBand position="top" />
      <BorderBand position="bottom" />

      {/* Rotating code-generated lotus bloom medallion behind seal */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-10">
        <RotatingMedallion config={medallion} />
      </div>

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

      {/* Symmetric, fully visible radial lotus petal ring around the circular medallion */}
      <div
        ref={petalsRef}
        className="pointer-events-none relative w-[310px] h-[310px] sm:w-[370px] sm:h-[370px] flex items-center justify-center z-[16]"
        aria-hidden="true"
      >
        <svg viewBox="0 0 320 320" className="w-full h-full">
          {PETAL_ANGLES.map((deg) => (
            <g key={deg} transform={`rotate(${deg} 160 160)`}>
              <path
                d="M160 10 C176 46, 176 82, 160 102 C144 82, 144 46, 160 10Z"
                fill="var(--skin-bg-deep-dark)"
                stroke="var(--skin-accent-gold)"
                strokeWidth="1.5"
                opacity="0.92"
              />
            </g>
          ))}
        </svg>
      </div>

      {/* Circular Lotus Medallion Seal */}
      <button
        ref={sealRef}
        type="button"
        onClick={handleTap}
        className="absolute z-20 w-[232px] h-[232px] sm:w-[264px] sm:h-[264px] rounded-full border-2 flex flex-col items-center justify-center px-5 text-center cursor-pointer transition-transform active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--skin-accent-gold)]"
        style={{
          backgroundColor: "var(--skin-bg-deep-dark)",
          borderColor: "var(--skin-accent-gold)",
          color: "var(--skin-bg-surface)",
        }}
      >
        <span
          className="pointer-events-none absolute inset-2 rounded-full border border-[var(--skin-accent-gold-light)] animate-seal-shimmer"
          aria-hidden="true"
        />
        <p
          className="text-[11px] sm:text-xs tracking-wide mb-1.5"
          style={{ color: "var(--skin-accent-gold-light)" }}
        >
          {blessing}
        </p>
        <ThemeMotif motif={motif} className="w-10 h-10 sm:w-12 sm:h-12 mb-1.5" />
        <span className="font-heading text-sm sm:text-base leading-snug px-2">
          {tapPrompt}
        </span>
        <span
          className="mt-1 text-[10px] sm:text-xs uppercase tracking-[0.2em]"
          style={{ color: "var(--skin-accent-gold)" }}
        >
          {tapSub}
        </span>
      </button>
    </div>
  );
}
