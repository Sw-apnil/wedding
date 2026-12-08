export type MedallionStyle = "mandala" | "star" | "lotus";
export type PatternStyle = "jaali" | "brocade" | "lotus-tile";

export interface MandalaConfig {
  style: MedallionStyle;
  petalCount: number;
  rings: number;
  radius: number;
}

export interface GeneratedPetal {
  d: string;
  rotation: number;
  ringIndex: number;
}

export interface GeneratedRing {
  r: number;
  dashed: boolean;
  strokeWidth: number;
}

/**
 * Generates radial mandala/medallion SVG geometry from (petalCount, rings, radius).
 */
export function generateMandalaGeometry(config: MandalaConfig): {
  rings: GeneratedRing[];
  petals: GeneratedPetal[];
  starPolygon: string | null;
} {
  const { petalCount, rings, radius, style } = config;
  const cx = radius;
  const cy = radius;

  const generatedRings: GeneratedRing[] = [];
  for (let i = 1; i <= rings; i++) {
    const r = Math.round((radius * 0.92 * i) / rings);
    generatedRings.push({
      r,
      dashed: i % 2 === 0,
      strokeWidth: i === rings ? 1.6 : 1,
    });
  }

  const petals: GeneratedPetal[] = [];
  const stepAngle = 360 / petalCount;

  for (let ringIdx = 1; ringIdx <= rings; ringIdx++) {
    const innerR = (radius * 0.25 * ringIdx) / rings;
    const outerR = (radius * 0.88 * ringIdx) / rings;
    const spread = Math.max(8, (outerR - innerR) * (style === "lotus" ? 0.42 : 0.3));

    for (let p = 0; p < petalCount; p++) {
      const baseAngle = p * stepAngle + (ringIdx % 2 === 0 ? stepAngle / 2 : 0);
      const tipY = cy - outerR;
      const baseY = cy - innerR;
      const midY = (tipY + baseY) / 2;

      const d =
        style === "star"
          ? `M ${cx} ${tipY} L ${cx + spread * 0.45} ${midY} L ${cx} ${baseY} L ${cx - spread * 0.45} ${midY} Z`
          : `M ${cx} ${tipY} C ${cx + spread} ${midY}, ${cx + spread * 0.7} ${baseY}, ${cx} ${baseY} C ${cx - spread * 0.7} ${baseY}, ${cx - spread} ${midY}, ${cx} ${tipY} Z`;

      petals.push({
        d,
        rotation: baseAngle,
        ringIndex: ringIdx,
      });
    }
  }

  let starPolygon: string | null = null;
  if (style === "star") {
    const points: string[] = [];
    const totalPts = petalCount * 2;
    for (let i = 0; i < totalPts; i++) {
      const angleRad = ((i * 360) / totalPts - 90) * (Math.PI / 180);
      const r = i % 2 === 0 ? radius * 0.88 : radius * 0.46;
      const x = (cx + r * Math.cos(angleRad)).toFixed(1);
      const y = (cy + r * Math.sin(angleRad)).toFixed(1);
      points.push(`${x},${y}`);
    }
    starPolygon = points.join(" ");
  }

  return { rings: generatedRings, petals, starPolygon };
}
