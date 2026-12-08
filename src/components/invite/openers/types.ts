import type { MotifType } from "@/lib/themes";

export interface OpenerComponentProps {
  blessing: string;
  tapPrompt: string;
  tapSub: string;
  motif: MotifType;
  overlayPos: string;
  reducedMotion: boolean;
  onReveal: (tl: gsap.core.Timeline) => void;
  onComplete: () => void;
}
