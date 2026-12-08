import type { MandalaConfig, PatternStyle } from "./svg-generators";

export type OpenerType = "Gate" | "Curtain" | "LotusBloom";
export type ParticleType = "marigold" | "sparks" | "lotus";
export type MotifType = "kalash" | "mandala" | "lotus";

export interface ThemePalette {
  bgDeep: string;
  bgDeepDark: string;
  bgSurface: string;
  bgCard: string;
  accent: string;
  accentLight: string;
  textDark: string;
  textMuted: string;
  border: string;
}

export interface InviteTheme {
  id: string;
  name: string;
  tagline: string;
  palette: ThemePalette;
  fonts: {
    heading: string;
    body: string;
  };
  motif: MotifType;
  opener: OpenerType;
  particles: ParticleType;
  pattern: {
    style: PatternStyle;
    coverOpacity: number;
    cardOpacity: number;
  };
  medallion: MandalaConfig;
}

export const DEFAULT_THEME_ID = "rajwada";

export const INVITE_THEMES: InviteTheme[] = [
  {
    id: "rajwada",
    name: "Rajwada",
    tagline: "Crimson & Gold • Ornate Gate",
    palette: {
      bgDeep: "#7A0F1B",
      bgDeepDark: "#570912",
      bgSurface: "#FFF6E5",
      bgCard: "#FFFDF8",
      accent: "#D4A24C",
      accentLight: "#E8C57B",
      textDark: "#3A0A10",
      textMuted: "#6E3238",
      border: "#D4A24C",
    },
    fonts: {
      heading: "var(--font-heading), Georgia, serif",
      body: "var(--font-body), Georgia, serif",
    },
    motif: "kalash",
    opener: "Gate",
    particles: "marigold",
    pattern: {
      style: "jaali",
      coverOpacity: 0.11,
      cardOpacity: 0.06,
    },
    medallion: {
      style: "mandala",
      petalCount: 12,
      rings: 3,
      radius: 150,
    },
  },
  {
    id: "banaras",
    name: "Banaras Silk",
    tagline: "Royal Indigo & Gold • Velvet Curtain",
    palette: {
      bgDeep: "#162447",
      bgDeepDark: "#0E1730",
      bgSurface: "#FAF5E8",
      bgCard: "#FFFDF9",
      accent: "#C99A3B",
      accentLight: "#E6C67A",
      textDark: "#141D38",
      textMuted: "#475577",
      border: "#C99A3B",
    },
    fonts: {
      heading: "var(--font-heading), Georgia, serif",
      body: "var(--font-body), Georgia, serif",
    },
    motif: "mandala",
    opener: "Curtain",
    particles: "sparks",
    pattern: {
      style: "brocade",
      coverOpacity: 0.11,
      cardOpacity: 0.06,
    },
    medallion: {
      style: "star",
      petalCount: 8,
      rings: 3,
      radius: 150,
    },
  },
  {
    id: "pushkar",
    name: "Pushkar Lotus",
    tagline: "Emerald & Gold • Lotus Bloom",
    palette: {
      bgDeep: "#134E3A",
      bgDeepDark: "#0B3527",
      bgSurface: "#F8FBF6",
      bgCard: "#FFFFFF",
      accent: "#D49B38",
      accentLight: "#EED08A",
      textDark: "#0F2F24",
      textMuted: "#356150",
      border: "#D49B38",
    },
    fonts: {
      heading: "var(--font-heading), Georgia, serif",
      body: "var(--font-body), Georgia, serif",
    },
    motif: "lotus",
    opener: "LotusBloom",
    particles: "lotus",
    pattern: {
      style: "lotus-tile",
      coverOpacity: 0.11,
      cardOpacity: 0.06,
    },
    medallion: {
      style: "lotus",
      petalCount: 10,
      rings: 3,
      radius: 150,
    },
  },
];

export function getThemeById(themeId?: string | null): InviteTheme {
  return INVITE_THEMES.find((t) => t.id === themeId) ?? INVITE_THEMES[0];
}
