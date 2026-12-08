import Link from "next/link";
import { WeddingInviteEngine } from "@/components/invite/WeddingInviteEngine";
import { DEMO_CARD, DEMO_GUEST } from "@/lib/demo-data";

export default function DemoPage() {
  return (
    <div className="relative min-h-screen">
      <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-[var(--skin-accent-gold)] bg-[var(--skin-bg-deep-dark)]/95 px-4 py-2 text-xs text-[var(--skin-bg-surface)] shadow-lg backdrop-blur-sm">
        <span className="opacity-85">Demo Invite</span>
        <span aria-hidden="true">•</span>
        <Link
          href="/build"
          className="font-semibold text-[var(--skin-accent-gold-light)] hover:underline"
        >
          Build yours →
        </Link>
      </div>
      <WeddingInviteEngine card={DEMO_CARD} guest={DEMO_GUEST} />
    </div>
  );
}
