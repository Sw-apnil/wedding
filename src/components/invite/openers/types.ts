import type { MandalaConfig, PatternStyle } from "@/lib/svg-generators";
import type { MotifType } from "@/lib/themes";

export interface OpenerComponentProps {
  blessing: string;
  tapPrompt: string;
  tapSub: string;
  motif: MotifType;
  pattern: {
    style: PatternStyle;
    coverOpacity: number;
  };
  medallion: MandalaConfig;
  overlayPos: string;
  reducedMotion: boolean;
  watermark?: boolean;
  onReveal: (tl: gsap.core.Timeline) => void;
  onComplete: () => void;
}
