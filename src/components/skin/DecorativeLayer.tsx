"use client";

import React, { useId, useMemo } from "react";
import {
  generateMandalaGeometry,
  type MandalaConfig,
  type PatternStyle,
} from "@/lib/svg-generators";

export function TiledPatternBg({
  patternStyle,
  opacity,
  color = "var(--skin-accent-gold)",
}: {
  patternStyle: PatternStyle;
  opacity: number;
  color?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const patternId = `pat-${patternStyle}-${uid}`;

  return (
    <svg
      className="pointer-events-none absolute inset-0 w-full h-full"
      style={{ opacity }}
      aria-hidden="true"
    >
      <defs>
        {patternStyle === "jaali" && (
          <pattern id={patternId} width="48" height="48" patternUnits="userSpaceOnUse">
            <path
              d="M24 0 L48 24 L24 48 L0 24 Z"
              fill="none"
              stroke={color}
              strokeWidth="1.2"
            />
            <path
              d="M24 8 L40 24 L24 40 L8 24 Z"
              fill="none"
              stroke={color}
              strokeWidth="0.9"
            />
            <circle cx="24" cy="24" r="3" fill={color} />
            <circle cx="0" cy="0" r="2" fill={color} />
            <circle cx="48" cy="0" r="2" fill={color} />
            <circle cx="0" cy="48" r="2" fill={color} />
            <circle cx="48" cy="48" r="2" fill={color} />
          </pattern>
        )}

        {patternStyle === "brocade" && (
          <pattern id={patternId} width="56" height="56" patternUnits="userSpaceOnUse">
            {/* Subtle diamond brocade mesh */}
            <path
              d="M28 0 L56 28 L28 56 L0 28 Z"
              fill="none"
              stroke={color}
              strokeWidth="0.7"
              strokeDasharray="2 3"
            />
            {/* Geometric paisley butti */}
            <path
              d="M28 14 C34 19, 36 27, 32 33 C29 37, 23 36, 22 31 C21 25, 25 20, 28 14 Z"
              fill="none"
              stroke={color}
              strokeWidth="1.3"
            />
            <circle cx="28" cy="29" r="2.2" fill={color} />
            <circle cx="10" cy="10" r="1.4" fill={color} />
            <circle cx="46" cy="46" r="1.4" fill={color} />
          </pattern>
        )}

        {patternStyle === "lotus-tile" && (
          <pattern id={patternId} width="52" height="52" patternUnits="userSpaceOnUse">
            {/* Overlapping lotus petal arcs */}
            <path
              d="M26 4 C36 16, 36 32, 26 44 C16 32, 16 16, 26 4 Z"
              fill="none"
              stroke={color}
              strokeWidth="1.1"
            />
            <path
              d="M0 30 C10 42, 10 52, 0 52 M52 30 C42 42, 42 52, 52 52"
              fill="none"
              stroke={color}
              strokeWidth="1.1"
            />
            <path
              d="M0 4 C10 16, 10 32, 0 44 M52 4 C42 16, 42 32, 52 44"
              fill="none"
              stroke={color}
              strokeWidth="1.1"
            />
            <circle cx="26" cy="24" r="2" fill={color} />
          </pattern>
        )}
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

export function RotatingMedallion({
  config,
  className = "w-[320px] h-[320px] sm:w-[420px] sm:h-[420px]",
}: {
  config: MandalaConfig;
  className?: string;
}) {
  const geometry = useMemo(() => generateMandalaGeometry(config), [config]);
  const size = config.radius * 2;

  return (
    <div
      className={`pointer-events-none flex items-center justify-center ${className}`}
      style={{ opacity: 0.16 }}
      aria-hidden="true"
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full h-full animate-slow-spin"
        fill="none"
      >
        {geometry.rings.map((ring, idx) => (
          <circle
            key={`r-${idx}`}
            cx={config.radius}
            cy={config.radius}
            r={ring.r}
            stroke="var(--skin-accent-gold-light)"
            strokeWidth={ring.strokeWidth}
            strokeDasharray={ring.dashed ? "4 4" : undefined}
          />
        ))}
        {geometry.starPolygon && (
          <polygon
            points={geometry.starPolygon}
            stroke="var(--skin-accent-gold-light)"
            strokeWidth="1.5"
            fill="none"
          />
        )}
        {geometry.petals.map((petal, idx) => (
          <path
            key={`p-${idx}`}
            d={petal.d}
            transform={`rotate(${petal.rotation} ${config.radius} ${config.radius})`}
            stroke="var(--skin-accent-gold-light)"
            strokeWidth="1.1"
            fill="none"
          />
        ))}
        <circle
          cx={config.radius}
          cy={config.radius}
          r={10}
          stroke="var(--skin-accent-gold-light)"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}

export function FiligreeCorner({ className = "w-14 h-14" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M6 74 V18 C6 11.4 11.4 6 18 6 H74"
        stroke="var(--skin-accent-gold)"
        strokeWidth="2"
      />
      <path
        d="M13 62 V20 C13 16.1 16.1 13 20 13 H62"
        stroke="var(--skin-accent-gold)"
        strokeWidth="1.1"
        opacity="0.8"
      />
      {/* Ornamental corner motif */}
      <path
        d="M18 36 C18 24, 24 18, 36 18 C28 24, 24 28, 18 36 Z"
        fill="var(--skin-accent-gold)"
        fillOpacity="0.35"
        stroke="var(--skin-accent-gold)"
        strokeWidth="1.2"
      />
      <circle cx="15" cy="15" r="3" fill="var(--skin-accent-gold)" />
      <circle cx="46" cy="13" r="1.8" fill="var(--skin-accent-gold)" />
      <circle cx="13" cy="46" r="1.8" fill="var(--skin-accent-gold)" />
    </svg>
  );
}

export function BorderBand({ position }: { position: "top" | "bottom" }) {
  const uid = useId().replace(/:/g, "");
  const bandId = `band-${position}-${uid}`;
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 ${
        position === "top" ? "top-0" : "bottom-0 rotate-180"
      } h-4 sm:h-5 z-20 overflow-hidden`}
      aria-hidden="true"
    >
      <svg className="w-full h-full" preserveAspectRatio="none">
        <defs>
          <pattern id={bandId} width="24" height="20" patternUnits="userSpaceOnUse">
            <path
              d="M0 18 L12 4 L24 18"
              fill="none"
              stroke="var(--skin-accent-gold)"
              strokeWidth="1.4"
            />
            <circle cx="12" cy="14" r="2" fill="var(--skin-accent-gold-light)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="var(--skin-bg-deep-dark)" fillOpacity="0.72" />
        <rect width="100%" height="100%" fill={`url(#${bandId})`} />
        <line
          x1="0"
          y1="19"
          x2="100%"
          y2="19"
          stroke="var(--skin-accent-gold)"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}

export function JharokhaFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto max-w-md pt-11 pb-6 px-6 sm:pt-12 sm:pb-7 sm:px-9">
      {/* Jharokha scalloped arch border */}
      <svg
        viewBox="0 0 360 280"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <path
          d="M16 270 V84 C16 64 46 58 64 42 C82 26 118 18 180 8 C242 18 278 26 296 42 C314 58 344 64 344 84 V270 Z"
          fill="var(--skin-bg-card)"
          stroke="var(--skin-accent-gold)"
          strokeWidth="2.2"
        />
        <path
          d="M24 262 V88 C24 70 52 64 68 50 C84 36 122 28 180 18 C238 28 276 36 292 50 C308 64 336 70 336 88 V262 Z"
          fill="none"
          stroke="var(--skin-accent-gold)"
          strokeWidth="1"
          opacity="0.65"
        />
      </svg>
      <div className="relative z-10">{children}</div>
    </div>
  );
}
