"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import type { GuestInviteData, InviteLanguage, WeddingCardData } from "@/lib/types";
import { downloadEventIcs } from "@/lib/ics";
import { validateGoogleMapsUrl } from "@/lib/validation";
import {
  CornerOrnament,
  DiyaMotif,
  GoldDivider,
  KalashMotif,
  MarigoldPetalSvg,
} from "@/components/skin/HinduMotifs";

interface WeddingInviteEngineProps {
  card: WeddingCardData;
  guest: GuestInviteData;
  watermark?: boolean;
  contained?: boolean;
  onRsvp?: (rsvp: "yes" | "no", headCount: number) => Promise<void> | void;
}

const PETAL_CONFIG = [
  { left: "6%", duration: "6.5s", delay: "0s", drift: "18px", rot: "200deg", color: "#F59E0B" },
  { left: "14%", duration: "7.8s", delay: "1.1s", drift: "-22px", rot: "-180deg", color: "#FBBF24" },
  { left: "23%", duration: "6.2s", delay: "0.4s", drift: "26px", rot: "250deg", color: "#D97706" },
  { left: "34%", duration: "8.1s", delay: "2.2s", drift: "-16px", rot: "160deg", color: "#F59E0B" },
  { left: "46%", duration: "6.9s", delay: "0.9s", drift: "20px", rot: "-220deg", color: "#FBBF24" },
  { left: "58%", duration: "7.4s", delay: "1.6s", drift: "-24px", rot: "210deg", color: "#D97706" },
  { left: "69%", duration: "6.4s", delay: "0.2s", drift: "14px", rot: "-170deg", color: "#F59E0B" },
  { left: "78%", duration: "8.3s", delay: "2.7s", drift: "-18px", rot: "260deg", color: "#FBBF24" },
  { left: "88%", duration: "6.8s", delay: "1.3s", drift: "22px", rot: "-200deg", color: "#D97706" },
  { left: "94%", duration: "7.6s", delay: "0.6s", drift: "-15px", rot: "190deg", color: "#F59E0B" },
];

const COPY = {
  hi: {
    blessing: "॥ श्री गणेशाय नमः ॥",
    tapPrompt: "निमंत्रण खोलने के लिए स्पर्श करें",
    tapSub: "Tap to open",
    inviteSuffix: "जी, आप सपरिवार आमंत्रित हैं",
    weds: "संग",
    eventsTitle: "मांगलिक कार्यक्रम",
    mapBtn: "मानचित्र (Map)",
    calBtn: "कैलेंडर में जोड़ें",
    rsvpTitle: "कृपया अपनी उपस्थिति की पुष्टि करें",
    willAttend: "सपरिवार पधारेंगे",
    cantAttend: "क्षमा करें, नहीं आ पाएंगे",
    guestsLabel: "अतिथियों की संख्या",
    saveRsvp: "पुष्टि भेजें",
    saving: "सहेजा जा रहा है...",
    savedYes: "आपकी स्वीकृति दर्ज हो गई है। आपका स्वागत है!",
    savedNo: "आपकी सूचना मिल गई है। आपकी शुभकामनाओं के लिए धन्यवाद।",
    rsvpError: "कुछ गड़बड़ हुई, कृपया पुनः प्रयास करें।",
    toggleLabel: "English",
    fromFamilies: "स्नेहिल निवेदक",
  },
  en: {
    blessing: "॥ श्री गणेशाय नमः ॥",
    tapPrompt: "Tap to Open Invitation",
    tapSub: "शुभ विवाह निमंत्रण",
    inviteSuffix: "ji, aap sapariwar aamantrit hain",
    weds: "weds",
    eventsTitle: "Wedding Celebrations",
    mapBtn: "Map",
    calBtn: "Add to calendar",
    rsvpTitle: "Kindly Confirm Your Presence",
    willAttend: "Will attend",
    cantAttend: "Can't attend",
    guestsLabel: "Number of guests",
    saveRsvp: "Confirm RSVP",
    saving: "Saving...",
    savedYes: "Thank you! Your attendance is confirmed.",
    savedNo: "Thank you for letting us know. We'll miss you!",
    rsvpError: "Could not save RSVP. Please try again.",
    toggleLabel: "हिन्दी",
    fromFamilies: "With Warm Regards",
  },
} as const;

export function WeddingInviteEngine({
  card,
  guest,
  watermark = false,
  contained = false,
  onRsvp,
}: WeddingInviteEngineProps) {
  const [lang, setLang] = useState<InviteLanguage>(card.language || "hi");
  const [opened, setOpened] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [rsvpChoice, setRsvpChoice] = useState<"yes" | "no" | null>(guest.rsvp);
  const [headCount, setHeadCount] = useState<number>(guest.head_count ?? 2);
  const [rsvpStatus, setRsvpStatus] = useState<"idle" | "saving" | "saved" | "error">(
    guest.rsvp ? "saved" : "idle"
  );

  const gateLeftRef = useRef<HTMLDivElement>(null);
  const gateRightRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const revealItemsRef = useRef<HTMLDivElement>(null);

  const t = COPY[lang];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyPreference = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        setOpened(true);
      }
    };
    applyPreference();
    mq.addEventListener("change", applyPreference);
    return () => mq.removeEventListener("change", applyPreference);
  }, []);

  const coupleTitle = useMemo(() => `${card.groom} & ${card.bride}`, [card.groom, card.bride]);

  const handleOpen = () => {
    if (opened) return;
    if (reducedMotion) {
      setOpened(true);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setOpened(true);
      },
    });

    tl.to(sealRef.current, {
      scale: 0.75,
      opacity: 0,
      duration: 0.3,
      ease: "power2.in",
    })
      .to(
        gateLeftRef.current,
        {
          xPercent: -102,
          duration: 0.85,
          ease: "power3.inOut",
        },
        "-=0.1"
      )
      .to(
        gateRightRef.current,
        {
          xPercent: 102,
          duration: 0.85,
          ease: "power3.inOut",
        },
        "<"
      )
      .fromTo(
        cardRef.current,
        { opacity: 0, y: 18, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "power2.out" },
        "-=0.4"
      );

    if (revealItemsRef.current) {
      const children = revealItemsRef.current.querySelectorAll("[data-reveal]");
      tl.fromTo(
        children,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.1, ease: "power2.out" },
        "-=0.25"
      );
    }
  };

  const handleRsvpSubmit = async (choice: "yes" | "no", count: number) => {
    setRsvpChoice(choice);
    setRsvpStatus("saving");
    try {
      if (onRsvp) {
        await onRsvp(choice, choice === "yes" ? count : 1);
      }
      setRsvpStatus("saved");
    } catch {
      setRsvpStatus("error");
    }
  };

  const overlayPos = contained ? "absolute inset-0" : "fixed inset-0";

  return (
    <div
      className={`relative ${
        contained
          ? opened
            ? "min-h-[480px]"
            : "h-[480px] sm:h-[540px] overflow-hidden"
          : opened
            ? "min-h-screen"
            : "h-screen overflow-hidden"
      } w-full overflow-x-hidden flex flex-col items-center justify-center px-3 py-6 sm:py-10`}
      style={{ backgroundColor: "var(--skin-bg-deep)" }}
    >
      {/* Falling marigold petals after opening (hidden if prefers-reduced-motion) */}
      {opened && !reducedMotion && (
        <div
          className={`pointer-events-none ${overlayPos} overflow-hidden z-20`}
          aria-hidden="true"
        >
          {PETAL_CONFIG.map((p, idx) => (
            <div
              key={idx}
              className="animate-petal absolute -top-8"
              style={
                {
                  left: p.left,
                  "--petal-duration": p.duration,
                  "--petal-delay": p.delay,
                  "--petal-drift": p.drift,
                  "--petal-rot": p.rot,
                } as React.CSSProperties
              }
            >
              <MarigoldPetalSvg color={p.color} />
            </div>
          ))}
        </div>
      )}

      {/* Watermark overlay for unpaid/preview cards */}
      {watermark && (
        <div
          className={`pointer-events-none ${overlayPos} z-40 flex items-center justify-center overflow-hidden select-none`}
          aria-hidden="true"
        >
          <div className="rotate-[-32deg] text-[var(--skin-accent-gold)]/20 font-heading text-5xl sm:text-7xl tracking-[0.25em] font-bold whitespace-nowrap border-4 border-[var(--skin-accent-gold)]/20 px-8 py-3">
            PREVIEW • PREVIEW
          </div>
        </div>
      )}

      {/* Ornate Gate Overlay (Stage 1 & 2) */}
      {!opened && (
        <div className={`${overlayPos} z-30 flex items-center justify-center overflow-hidden`}>
          {/* Left Gate Door */}
          <div
            ref={gateLeftRef}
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

          {/* Right Gate Door */}
          <div
            ref={gateRightRef}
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

          {/* Center Tap-to-Open Seal */}
          <button
            ref={sealRef}
            type="button"
            onClick={handleOpen}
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
              {t.blessing}
            </p>
            <KalashMotif className="w-12 h-12 sm:w-16 sm:h-16 mb-2 sm:mb-3" />
            <span className="font-heading text-lg sm:text-2xl text-center leading-snug">
              {t.tapPrompt}
            </span>
            <span
              className="mt-1.5 sm:mt-2 text-[11px] sm:text-xs uppercase tracking-[0.2em]"
              style={{ color: "var(--skin-accent-gold)" }}
            >
              {t.tapSub}
            </span>
          </button>
        </div>
      )}

      {/* Main Invitation Card (Stages 3–6) */}
      <main
        ref={cardRef}
        className={`relative z-10 w-full max-w-xl rounded-2xl border-2 shadow-2xl px-4 py-6 sm:px-9 sm:py-10 transition-opacity ${
          opened ? "opacity-100" : "absolute opacity-0 pointer-events-none"
        }`}
        style={{
          backgroundColor: "var(--skin-bg-surface)",
          borderColor: "var(--skin-border-gold)",
          color: "var(--skin-text-dark)",
        }}
      >
        {/* Corner ornaments */}
        <CornerOrnament className="w-9 h-9 absolute top-3 left-3" />
        <CornerOrnament className="w-9 h-9 absolute top-3 right-3 rotate-90" />
        <CornerOrnament className="w-9 h-9 absolute bottom-3 left-3 -rotate-90" />
        <CornerOrnament className="w-9 h-9 absolute bottom-3 right-3 rotate-180" />

        {/* Language Toggle */}
        <div className="flex justify-end mb-2">
          <button
            type="button"
            onClick={() => setLang((prev) => (prev === "hi" ? "en" : "hi"))}
            className="text-xs font-semibold px-3 py-1 rounded-full border cursor-pointer transition-colors"
            style={{
              borderColor: "var(--skin-accent-gold)",
              color: "var(--skin-bg-deep)",
              backgroundColor: "var(--skin-bg-card)",
            }}
          >
            {t.toggleLabel}
          </button>
        </div>

        <div ref={revealItemsRef} className="space-y-6 text-center">
          {/* Sacred Invocation (text only, no deity image) */}
          <div data-reveal className="flex flex-col items-center gap-2">
            <p
              className="font-heading text-base sm:text-lg font-semibold"
              style={{ color: "var(--skin-bg-deep)" }}
            >
              {t.blessing}
            </p>
            <KalashMotif className="w-12 h-12" />
          </div>

          {/* Step 3: Personalized Guest Greeting */}
          <section
            data-reveal
            className="rounded-xl border px-4 py-4"
            style={{
              backgroundColor: "var(--skin-bg-card)",
              borderColor: "var(--skin-accent-gold)",
            }}
          >
            <p
              className="font-heading text-xl sm:text-2xl leading-relaxed"
              style={{ color: "var(--skin-bg-deep)" }}
            >
              <span className="font-bold underline decoration-[var(--skin-accent-gold)] underline-offset-4">
                {guest.name}
              </span>{" "}
              {t.inviteSuffix}
            </p>
          </section>

          <div data-reveal className="flex justify-center">
            <GoldDivider className="w-48 h-5" />
          </div>

          {/* Step 4: Couple Names & Families */}
          <section data-reveal className="space-y-3">
            <h1
              className="font-heading text-3xl sm:text-4xl leading-tight"
              style={{ color: "var(--skin-bg-deep)" }}
            >
              {card.groom}
            </h1>
            <p
              className="text-sm uppercase tracking-[0.2em] font-semibold"
              style={{ color: "var(--skin-accent-gold)" }}
            >
              — {t.weds} —
            </p>
            <h2
              className="font-heading text-3xl sm:text-4xl leading-tight"
              style={{ color: "var(--skin-bg-deep)" }}
            >
              {card.bride}
            </h2>

            <div
              className="pt-3 text-sm sm:text-base space-y-1"
              style={{ color: "var(--skin-text-muted)" }}
            >
              <p className="text-xs uppercase tracking-widest font-semibold">
                {t.fromFamilies}
              </p>
              <p>{card.groom_family}</p>
              <p>{card.bride_family}</p>
            </div>
          </section>

          <div data-reveal className="flex items-center justify-center gap-3">
            <DiyaMotif className="w-7 h-7" />
            <GoldDivider className="w-40 h-5" />
            <DiyaMotif className="w-7 h-7" />
          </div>

          {/* Step 5: Event List */}
          <section data-reveal className="space-y-4 text-left">
            <h3
              className="font-heading text-xl sm:text-2xl text-center"
              style={{ color: "var(--skin-bg-deep)" }}
            >
              {t.eventsTitle}
            </h3>

            <div className="space-y-3">
              {card.events.map((ev, idx) => {
                const safeMapUrl = validateGoogleMapsUrl(ev.map_url);
                return (
                  <div
                    key={idx}
                    className="rounded-xl border p-4 space-y-2"
                    style={{
                      backgroundColor: "var(--skin-bg-card)",
                      borderColor: "var(--skin-accent-gold)",
                    }}
                  >
                    <h4
                      className="font-heading text-lg font-semibold"
                      style={{ color: "var(--skin-bg-deep)" }}
                    >
                      {ev.name}
                    </h4>
                    <p className="text-sm" style={{ color: "var(--skin-text-dark)" }}>
                      {ev.date} • {ev.time}
                    </p>
                    <p className="text-sm" style={{ color: "var(--skin-text-muted)" }}>
                      {ev.venue}
                    </p>

                    <div className="pt-2 flex flex-wrap gap-2">
                      {safeMapUrl && (
                        <a
                          href={safeMapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border transition-colors"
                          style={{
                            borderColor: "var(--skin-bg-deep)",
                            color: "var(--skin-bg-deep)",
                            backgroundColor: "var(--skin-bg-surface)",
                          }}
                        >
                          {t.mapBtn}
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => downloadEventIcs(ev, coupleTitle)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer transition-opacity hover:opacity-90"
                        style={{
                          backgroundColor: "var(--skin-bg-deep)",
                          color: "var(--skin-bg-surface)",
                        }}
                      >
                        {t.calBtn}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <div data-reveal className="flex justify-center">
            <GoldDivider className="w-48 h-5" />
          </div>

          {/* Step 6: One-Tap RSVP Block */}
          <section
            data-reveal
            className="rounded-xl border p-4 sm:p-5 space-y-4"
            style={{
              backgroundColor: "var(--skin-bg-card)",
              borderColor: "var(--skin-accent-gold)",
            }}
          >
            <h3
              className="font-heading text-lg sm:text-xl"
              style={{ color: "var(--skin-bg-deep)" }}
            >
              {t.rsvpTitle}
            </h3>

            {/* Head count selector (1-10) */}
            <div className="flex items-center justify-center gap-3">
              <label
                htmlFor="rsvp-head-count"
                className="text-sm font-medium"
                style={{ color: "var(--skin-text-dark)" }}
              >
                {t.guestsLabel}:
              </label>
              <select
                id="rsvp-head-count"
                value={headCount}
                onChange={(e) => setHeadCount(Number(e.target.value))}
                className="rounded-lg border px-3 py-1.5 text-sm font-semibold"
                style={{
                  borderColor: "var(--skin-accent-gold)",
                  backgroundColor: "var(--skin-bg-surface)",
                  color: "var(--skin-text-dark)",
                }}
              >
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={rsvpStatus === "saving"}
                onClick={() => handleRsvpSubmit("yes", headCount)}
                className="px-4 py-3 rounded-xl font-semibold text-sm cursor-pointer transition-all border-2"
                style={{
                  backgroundColor:
                    rsvpChoice === "yes" ? "var(--skin-bg-deep)" : "var(--skin-bg-surface)",
                  color:
                    rsvpChoice === "yes" ? "var(--skin-bg-surface)" : "var(--skin-bg-deep)",
                  borderColor: "var(--skin-bg-deep)",
                }}
              >
                ✓ {t.willAttend}
              </button>

              <button
                type="button"
                disabled={rsvpStatus === "saving"}
                onClick={() => handleRsvpSubmit("no", 1)}
                className="px-4 py-3 rounded-xl font-semibold text-sm cursor-pointer transition-all border-2"
                style={{
                  backgroundColor:
                    rsvpChoice === "no" ? "var(--skin-text-muted)" : "var(--skin-bg-surface)",
                  color:
                    rsvpChoice === "no" ? "var(--skin-bg-surface)" : "var(--skin-text-muted)",
                  borderColor: "var(--skin-text-muted)",
                }}
              >
                {t.cantAttend}
              </button>
            </div>

            {rsvpStatus === "saving" && (
              <p className="text-xs" style={{ color: "var(--skin-text-muted)" }}>
                {t.saving}
              </p>
            )}
            {rsvpStatus === "saved" && rsvpChoice === "yes" && (
              <p className="text-sm font-semibold text-emerald-800">{t.savedYes}</p>
            )}
            {rsvpStatus === "saved" && rsvpChoice === "no" && (
              <p className="text-sm font-semibold" style={{ color: "var(--skin-text-muted)" }}>
                {t.savedNo}
              </p>
            )}
            {rsvpStatus === "error" && (
              <p className="text-sm font-semibold text-red-700">{t.rsvpError}</p>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
