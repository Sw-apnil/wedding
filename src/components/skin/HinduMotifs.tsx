import React from "react";
import type { MotifType, ParticleType } from "@/lib/themes";

export function KalashMotif({ className = "w-14 h-14" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Mango leaves */}
      <path
        d="M40 28 C34 17, 22 15, 18 22 C24 25, 32 27, 40 28Z"
        fill="var(--skin-accent-gold)"
        opacity="0.88"
      />
      <path
        d="M40 28 C46 17, 58 15, 62 22 C56 25, 48 27, 40 28Z"
        fill="var(--skin-accent-gold)"
        opacity="0.88"
      />
      <path
        d="M40 26 C35 12, 28 8, 25 14 C30 19, 36 23, 40 26Z"
        fill="var(--skin-accent-gold)"
        opacity="0.68"
      />
      <path
        d="M40 26 C45 12, 52 8, 55 14 C50 19, 44 23, 40 26Z"
        fill="var(--skin-accent-gold)"
        opacity="0.68"
      />
      {/* Coconut */}
      <ellipse cx="40" cy="21" rx="8" ry="9" fill="#8A5A2B" stroke="var(--skin-accent-gold)" strokeWidth="1.5" />
      {/* Kalash rim */}
      <path
        d="M27 30 Q40 34 53 30 L50 35 Q40 38 30 35 Z"
        fill="var(--skin-accent-gold)"
      />
      {/* Kalash pot */}
      <path
        d="M30 35 C21 43, 21 58, 30 65 L50 65 C59 58, 59 43, 50 35 Z"
        fill="var(--skin-bg-deep)"
        stroke="var(--skin-accent-gold)"
        strokeWidth="2"
      />
      {/* Sacred swastik-free geometric diamond */}
      <path
        d="M40 43 L46 50 L40 57 L34 50 Z"
        stroke="var(--skin-accent-gold)"
        strokeWidth="1.5"
        fill="none"
      />
      <circle cx="40" cy="50" r="2" fill="var(--skin-accent-gold)" />
      {/* Base */}
      <path d="M29 65 H51 L54 70 H26 Z" fill="var(--skin-accent-gold)" />
    </svg>
  );
}

export function DiyaMotif({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Flame */}
      <path
        d="M32 10 C37 18, 38 25, 32 30 C26 25, 27 18, 32 10Z"
        fill="#F6B93B"
      />
      <path
        d="M32 16 C35 21, 35 26, 32 29 C29 26, 29 21, 32 16Z"
        fill="#FFF6E5"
      />
      {/* Bowl */}
      <path
        d="M14 34 C16 46, 24 50, 32 50 C40 50, 48 46, 50 34 Z"
        fill="var(--skin-bg-deep)"
        stroke="var(--skin-accent-gold)"
        strokeWidth="2"
      />
      <path d="M24 50 H40 L42 54 H22 Z" fill="var(--skin-accent-gold)" />
    </svg>
  );
}

export function GoldDivider({ className = "w-48 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line x1="10" y1="12" x2="96" y2="12" stroke="var(--skin-accent-gold)" strokeWidth="1.2" />
      <line x1="144" y1="12" x2="230" y2="12" stroke="var(--skin-accent-gold)" strokeWidth="1.2" />
      <path
        d="M120 4 L128 12 L120 20 L112 12 Z"
        stroke="var(--skin-accent-gold)"
        strokeWidth="1.5"
        fill="var(--skin-bg-surface)"
      />
      <circle cx="120" cy="12" r="2.5" fill="var(--skin-accent-gold)" />
      <circle cx="102" cy="12" r="1.8" fill="var(--skin-accent-gold)" />
      <circle cx="138" cy="12" r="1.8" fill="var(--skin-accent-gold)" />
    </svg>
  );
}

export function CornerOrnament({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4 44 V12 C4 7.5 7.5 4 12 4 H44"
        stroke="var(--skin-accent-gold)"
        strokeWidth="2"
      />
      <path
        d="M10 34 V14 C10 11.8 11.8 10 14 10 H34"
        stroke="var(--skin-accent-gold)"
        strokeWidth="1"
        opacity="0.7"
      />
      <circle cx="10" cy="10" r="2.5" fill="var(--skin-accent-gold)" />
    </svg>
  );
}

export function MarigoldPetalSvg({ color = "#F59E0B" }: { color?: string }) {
  return (
    <svg
      width="18"
      height="24"
      viewBox="0 0 18 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M9 1 C14 5, 17 12, 13 19 C11 22, 7 22, 5 19 C1 12, 4 5, 9 1Z"
        fill={color}
      />
      <path
        d="M9 5 C11 9, 11 14, 9 18"
        stroke="#B45309"
        strokeWidth="0.9"
        opacity="0.45"
      />
    </svg>
  );
}

export function GeometricMandalaMotif({ className = "w-14 h-14" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="40" cy="40" r="30" stroke="var(--skin-accent-gold)" strokeWidth="1.5" />
      <circle cx="40" cy="40" r="22" stroke="var(--skin-accent-gold)" strokeWidth="1" strokeDasharray="3 3" />
      <path
        d="M40 8 L48 28 L68 20 L52 40 L68 60 L48 52 L40 72 L32 52 L12 60 L28 40 L12 20 L32 28 Z"
        stroke="var(--skin-accent-gold)"
        strokeWidth="1.4"
        fill="var(--skin-bg-deep)"
        fillOpacity="0.85"
      />
      <circle cx="40" cy="40" r="7" fill="var(--skin-accent-gold)" />
      <circle cx="40" cy="40" r="3" fill="var(--skin-bg-surface)" />
    </svg>
  );
}

export function GeometricLotusMotif({ className = "w-14 h-14" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Center petal */}
      <path
        d="M40 12 C48 24, 48 44, 40 56 C32 44, 32 24, 40 12Z"
        fill="var(--skin-accent-gold)"
        fillOpacity="0.9"
        stroke="var(--skin-accent-gold-light)"
        strokeWidth="1.2"
      />
      {/* Inner side petals */}
      <path
        d="M40 56 C27 48, 22 32, 26 20 C34 26, 38 40, 40 56Z"
        fill="var(--skin-bg-deep)"
        stroke="var(--skin-accent-gold)"
        strokeWidth="1.5"
      />
      <path
        d="M40 56 C53 48, 58 32, 54 20 C46 26, 42 40, 40 56Z"
        fill="var(--skin-bg-deep)"
        stroke="var(--skin-accent-gold)"
        strokeWidth="1.5"
      />
      {/* Outer petals */}
      <path
        d="M40 58 C22 56, 12 44, 14 32 C24 36, 32 46, 40 58Z"
        fill="var(--skin-accent-gold)"
        fillOpacity="0.65"
      />
      <path
        d="M40 58 C58 56, 68 44, 66 32 C56 36, 48 46, 40 58Z"
        fill="var(--skin-accent-gold)"
        fillOpacity="0.65"
      />
      <path d="M22 62 Q40 68 58 62" stroke="var(--skin-accent-gold)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function ThemeMotif({
  motif,
  className = "w-14 h-14",
}: {
  motif: MotifType;
  className?: string;
}) {
  if (motif === "mandala") return <GeometricMandalaMotif className={className} />;
  if (motif === "lotus") return <GeometricLotusMotif className={className} />;
  return <KalashMotif className={className} />;
}

export function ThemeParticleSvg({
  type,
  color = "#F59E0B",
}: {
  type: ParticleType;
  color?: string;
}) {
  if (type === "sparks") {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z"
          fill={color}
        />
      </svg>
    );
  }
  if (type === "lotus") {
    return (
      <svg width="18" height="22" viewBox="0 0 18 22" fill="none" aria-hidden="true">
        <path
          d="M9 1 C14 6, 15 14, 9 21 C3 14, 4 6, 9 1Z"
          fill={color}
          opacity="0.88"
        />
      </svg>
    );
  }
  return <MarigoldPetalSvg color={color} />;
}
