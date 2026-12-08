"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { CornerOrnament, ThemeMotif } from "@/components/skin/HinduMotifs";
import type { OpenerComponentProps } from "./types";

export function GateOpener({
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
        className="absolute inset-y-0 left-0 w-1/2 border-r-2 flex items-center justify-end pr-4 sm:pr-8"
        style={{
          backgroundColor: "var(--skin-bg-deep)",
          borderColor: "var(--skin-accent-gold)",
          backgroundImage:
            "radial-gradient(circle at 30% 40%, rgba(212,162,76,0.12), transparent 65%)",
        }}
      >
        <div className="h-[88%] w-[88%] border border-[var(--skin-accent-gold)]/45 rounded-l-2xl relative flex items-center justify-center">
          <CornerOrnament className="w-8 h-8 absolute top-3 left-3" />
          <CornerOrnament className="w-8 h-8 absolute bottom-3 left-3 -rotate-90" />
        </div>
      </div>

      <div
        ref={rightRef}
        className="absolute inset-y-0 right-0 w-1/2 border-l-2 flex items-center justify-start pl-4 sm:pl-8"
        style={{
          backgroundColor: "var(--skin-bg-deep)",
          borderColor: "var(--skin-accent-gold)",
          backgroundImage:
            "radial-gradient(circle at 70% 40%, rgba(212,162,76,0.12), transparent 65%)",
        }}
      >
        <div className="h-[88%] w-[88%] border border-[var(--skin-accent-gold)]/45 rounded-r-2xl relative flex items-center justify-center">
          <CornerOrnament className="w-8 h-8 absolute top-3 right-3 rotate-90" />
          <CornerOrnament className="w-8 h-8 absolute bottom-3 right-3 rotate-180" />
        </div>
      </div>

      <button
        ref={sealRef}
        type="button"
        onClick={handleTap}
        className="relative z-10 max-w-[85%] flex flex-col items-center justify-center px-5 py-5 sm:px-8 sm:py-7 rounded-2xl border-2 shadow-2xl cursor-pointer transition-transform active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--skin-accent-gold)]"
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
