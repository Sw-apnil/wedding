"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ThemeMotif } from "@/components/skin/HinduMotifs";
import type { OpenerComponentProps } from "./types";

export function CurtainOpener({
  blessing,
  tapPrompt,
  tapSub,
  motif,
  overlayPos,
  reducedMotion,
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
      scale: 0.8,
      opacity: 0,
      duration: 0.28,
      ease: "power2.in",
    })
      .to(
        leftRef.current,
        {
          xPercent: -96,
          scaleX: 0.45,
          transformOrigin: "left center",
          duration: 0.9,
          ease: "power3.inOut",
        },
        "-=0.08"
      )
      .to(
        rightRef.current,
        {
          xPercent: 96,
          scaleX: 0.45,
          transformOrigin: "right center",
          duration: 0.9,
          ease: "power3.inOut",
        },
        "<"
      )
      .to(
        pelmetRef.current,
        {
          yPercent: -105,
          duration: 0.55,
          ease: "power2.in",
        },
        "-=0.65"
      );

    onReveal(tl);
  };

  return (
    <div className={`${overlayPos} z-30 flex items-center justify-center overflow-hidden`}>
      {/* Left Silk Curtain */}
      <div
        ref={leftRef}
        className="absolute inset-y-0 left-0 w-1/2 border-r-2"
        style={{
          backgroundColor: "var(--skin-bg-deep)",
          borderColor: "var(--skin-accent-gold)",
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 18px, rgba(0,0,0,0.16) 18px, rgba(0,0,0,0.16) 36px)",
        }}
      />

      {/* Right Silk Curtain */}
      <div
        ref={rightRef}
        className="absolute inset-y-0 right-0 w-1/2 border-l-2"
        style={{
          backgroundColor: "var(--skin-bg-deep)",
          borderColor: "var(--skin-accent-gold)",
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(0,0,0,0.16) 0px, rgba(0,0,0,0.16) 18px, rgba(255,255,255,0.04) 18px, rgba(255,255,255,0.04) 36px)",
        }}
      />

      {/* Top Scalloped Gold Pelmet */}
      <div
        ref={pelmetRef}
        className="absolute top-0 inset-x-0 h-8 border-b-2 z-10"
        style={{
          backgroundColor: "var(--skin-bg-deep-dark)",
          borderColor: "var(--skin-accent-gold)",
        }}
      />

      {/* Center Tap-to-Open Seal */}
      <button
        ref={sealRef}
        type="button"
        onClick={handleTap}
        className="relative z-20 max-w-[85%] flex flex-col items-center justify-center px-5 py-5 sm:px-8 sm:py-7 rounded-full border-2 shadow-2xl cursor-pointer transition-transform active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--skin-accent-gold)]"
        style={{
          backgroundColor: "var(--skin-bg-deep-dark)",
          borderColor: "var(--skin-accent-gold)",
          color: "var(--skin-bg-surface)",
        }}
      >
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
