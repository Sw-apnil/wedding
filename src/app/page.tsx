import Link from "next/link";
import { DiyaMotif, GoldDivider, KalashMotif } from "@/components/skin/HinduMotifs";
import { FREE_PROMO_LABEL, isFreeLaunchActive } from "@/lib/promo";

export default function HomePage() {
  const freeActive = isFreeLaunchActive();
  return (
    <div
      className="min-h-screen flex flex-col justify-between"
      style={{
        backgroundColor: "var(--skin-bg-deep)",
        color: "var(--skin-bg-surface)",
      }}
    >
      {/* Top Bar */}
      <header className="w-full max-w-5xl mx-auto px-5 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <DiyaMotif className="w-7 h-7" />
          <span className="font-heading text-lg sm:text-xl tracking-wide text-[var(--skin-accent-gold-light)]">
            शुभ निमंत्रण
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/demo"
            className="text-sm font-medium px-3.5 py-1.5 rounded-lg border border-[var(--skin-accent-gold)]/60 text-[var(--skin-bg-surface)] hover:bg-white/10 transition-colors"
          >
            Live Demo
          </Link>
          <Link
            href="/build"
            className="text-sm font-semibold px-4 py-1.5 rounded-lg bg-[var(--skin-accent-gold)] text-[var(--skin-text-dark)] hover:opacity-95 transition-opacity"
          >
            Build yours
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="w-full max-w-4xl mx-auto px-5 py-10 sm:py-16 text-center space-y-8">
        <p className="font-heading text-base sm:text-lg text-[var(--skin-accent-gold-light)]">
          ॥ श्री गणेशाय नमः ॥
        </p>

        <div className="flex justify-center">
          <KalashMotif className="w-16 h-16" />
        </div>

        <h1 className="font-heading text-3xl sm:text-5xl leading-tight text-[var(--skin-bg-surface)]">
          हर अतिथि के नाम के साथ व्यक्तिगत विवाह निमंत्रण
        </h1>

        <p className="max-w-2xl mx-auto text-base sm:text-lg text-[var(--skin-bg-surface)]/85 leading-relaxed">
          Create a royal animated Hindu wedding card in 2 minutes. Paste your guest list, get a
          personal link and WhatsApp preview for every family, and track RSVPs in real time.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <Link
            href="/build"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-semibold text-base bg-[var(--skin-accent-gold)] text-[var(--skin-text-dark)] shadow-lg hover:opacity-95 transition-opacity"
          >
            {freeActive ? `Build yours — ${FREE_PROMO_LABEL}` : "Build yours — ₹1,000 / wedding"}
          </Link>
          <Link
            href="/demo"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-semibold text-base border-2 border-[var(--skin-accent-gold)] text-[var(--skin-bg-surface)] hover:bg-white/10 transition-colors"
          >
            Open Live Demo →
          </Link>
        </div>
        {freeActive && (
          <p className="text-xs sm:text-sm text-[var(--skin-accent-gold-light)]">
            Launch Offer: Create &amp; share up to 150 personal guest links for free till 15 Dec 2026 (Reg. ₹1,000)
          </p>
        )}

        <div className="flex justify-center pt-4">
          <GoldDivider className="w-56 h-6" />
        </div>

        {/* 3 Key Features */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left pt-2">
          <div className="rounded-xl border border-[var(--skin-accent-gold)]/40 bg-[var(--skin-bg-deep-dark)]/70 p-5 space-y-2">
            <h2 className="font-heading text-lg text-[var(--skin-accent-gold-light)]">
              1. Personal Greeting
            </h2>
            <p className="text-sm text-[var(--skin-bg-surface)]/80">
              Each link opens with the guest&apos;s own name: &ldquo;जी, आप सपरिवार आमंत्रित हैं&rdquo; — plus a custom WhatsApp preview card.
            </p>
          </div>
          <div className="rounded-xl border border-[var(--skin-accent-gold)]/40 bg-[var(--skin-bg-deep-dark)]/70 p-5 space-y-2">
            <h2 className="font-heading text-lg text-[var(--skin-accent-gold-light)]">
              2. Fast on 4G Phones
            </h2>
            <p className="text-sm text-[var(--skin-bg-surface)]/80">
              Lightweight CSS &amp; GSAP animation under 1 MB with Google Maps links, .ics calendar downloads, and Hindi/English toggle.
            </p>
          </div>
          <div className="rounded-xl border border-[var(--skin-accent-gold)]/40 bg-[var(--skin-bg-deep-dark)]/70 p-5 space-y-2">
            <h2 className="font-heading text-lg text-[var(--skin-accent-gold-light)]">
              3. One-Tap RSVP
            </h2>
            <p className="text-sm text-[var(--skin-bg-surface)]/80">
              No login required. Guests confirm attendance and head count in one tap; hosts track opens &amp; RSVPs on their manage link.
            </p>
          </div>
        </section>
      </main>

      <footer className="w-full max-w-5xl mx-auto px-5 py-6 text-center text-xs text-[var(--skin-bg-surface)]/60 border-t border-[var(--skin-accent-gold)]/20">
        Shubh Nimantran • Personalized Animated Hindu Wedding Invitations
      </footer>
    </div>
  );
}
