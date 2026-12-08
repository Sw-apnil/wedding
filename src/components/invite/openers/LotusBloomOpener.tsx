"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ThemeMotif } from "@/components/skin/HinduMotifs";
import type { OpenerComponentProps } from "./types";

const PETAL_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export function LotusBloomOpener({
  blessing,
  tapPrompt,
  tapSub,
  motif,
  overlayPos,
  reducedMotion,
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
      duration: 0.28,
      ease: "power2.in",
    })
      .to(
        petalsRef.current,
        {
          scale: 2.3,
          rotation: 28,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
        },
        "-=0.1"
      )
      .to(
        backdropRef.current,
        {
          opacity: 0,
          duration: 0.45,
          ease: "power2.out",
        },
        "-=0.45"
      );

    onReveal(tl);
  };

  return (
    <div className={`${overlayPos} z-30 flex items-center justify-center overflow-hidden`}>
      <div
        ref={backdropRef}
        className="absolute inset-0"
        style={{
          backgroundColor: "var(--skin-bg-deep)",
          backgroundImage:
            "radial-gradient(circle at center, rgba(212,162,76,0.18), transparent 65%)",
        }}
      />

      {/* Geometric Blooming Lotus Petals */}
      <div
        ref={petalsRef}
        className="pointer-events-none relative w-72 h-72 sm:w-96 sm:h-96 flex items-center justify-center"
        aria-hidden="true"
      >
        <svg viewBox="0 0 240 240" className="w-full h-full">
          {PETAL_ANGLES.map((deg) => (
            <g key={deg} transform={`rotate(${deg} 120 120)`}>
              <path
                d="M120 12 C142 52, 142 96, 120 116 C98 96, 98 52, 120 12Z"
                fill="var(--skin-bg-deep-dark)"
                stroke="var(--skin-accent-gold)"
                strokeWidth="1.6"
                opacity="0.92"
              />
            </g>
          ))}
        </svg>
      </div>

      {/* Center Tap-to-Open Seal */}
      <button
        ref={sealRef}
        type="button"
        onClick={handleTap}
        className="absolute z-10 max-w-[82%] flex flex-col items-center justify-center px-5 py-5 sm:px-8 sm:py-7 rounded-2xl border-2 shadow-2xl cursor-pointer transition-transform active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--skin-accent-gold)]"
        style={{
          backgroundColor: "var(--skin-bg-deep-dark)",
          borderColor: "var(--skin-accent-gold)",
          color: "var(--skin-bg-surface)",
        }}
      >
        <p
          className="text-xs sm:text-base tracking-wide mb-2 text-center"
          style={{ color: "var(--skin-accent-gold-light)" }}
        >
          {blessing}
        </p>
        <ThemeMotif motif={motif} className="w-12 h-12 sm:w-16 sm:h-16 mb-2" />
        <span className="font-heading text-lg sm:text-2xl text-center leading-snug">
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
