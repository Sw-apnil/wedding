"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import type { GuestInviteData, InviteLanguage, WeddingCardData } from "@/lib/types";
import { downloadEventIcs } from "@/lib/ics";
import { getThemeById } from "@/lib/themes";
import { validateGoogleMapsUrl } from "@/lib/validation";
import {
  FiligreeCorner,
  JharokhaFrame,
  TiledPatternBg,
} from "@/components/skin/DecorativeLayer";
import {
  DiyaMotif,
  GoldDivider,
  ThemeMotif,
  ThemeParticleSvg,
} from "@/components/skin/HinduMotifs";
import { GateOpener } from "@/components/invite/openers/GateOpener";
import { CurtainOpener } from "@/components/invite/openers/CurtainOpener";
import { LotusBloomOpener } from "@/components/invite/openers/LotusBloomOpener";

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
  const theme = useMemo(() => getThemeById(card.theme_id), [card.theme_id]);
  const [lang, setLang] = useState<InviteLanguage>(card.language || "hi");
  const [opened, setOpened] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [rsvpChoice, setRsvpChoice] = useState<"yes" | "no" | null>(guest.rsvp);
  const [headCount, setHeadCount] = useState<number>(guest.head_count ?? 2);
  const [rsvpStatus, setRsvpStatus] = useState<"idle" | "saving" | "saved" | "error">(
    guest.rsvp ? "saved" : "idle"
  );

  const cardRef = useRef<HTMLDivElement>(null);
  const greetingRef = useRef<HTMLElement>(null);
  const underlineRef = useRef<HTMLSpanElement>(null);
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

  const handleRevealTimeline = (tl: gsap.core.Timeline) => {
    tl.fromTo(
      cardRef.current,
      { opacity: 0, y: 24, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "power2.out" },
      "-=0.4"
    );

    if (greetingRef.current) {
      tl.fromTo(
        greetingRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" },
        "-=0.2"
      );
    }

    if (underlineRef.current) {
      tl.fromTo(
        underlineRef.current,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.5, ease: "power2.inOut" },
        "-=0.15"
      );
    }

    if (revealItemsRef.current) {
      const children = revealItemsRef.current.querySelectorAll("[data-reveal]");
      tl.fromTo(
        children,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.42, stagger: 0.1, ease: "power2.out" },
        "-=0.1"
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

  const themeCssVars = {
    "--skin-bg-deep": theme.palette.bgDeep,
    "--skin-bg-deep-dark": theme.palette.bgDeepDark,
    "--skin-bg-surface": theme.palette.bgSurface,
    "--skin-bg-card": theme.palette.bgCard,
    "--skin-accent-gold": theme.palette.accent,
    "--skin-accent-gold-light": theme.palette.accentLight,
    "--skin-text-dark": theme.palette.textDark,
    "--skin-text-muted": theme.palette.textMuted,
    "--skin-border-gold": theme.palette.border,
    "--font-heading": theme.fonts.heading,
    "--font-body": theme.fonts.body,
    backgroundColor: "var(--skin-bg-deep)",
  } as React.CSSProperties;

  const openerProps = {
    blessing: t.blessing,
    tapPrompt: t.tapPrompt,
    tapSub: t.tapSub,
    motif: theme.motif,
    pattern: theme.pattern,
    medallion: theme.medallion,
    overlayPos,
    reducedMotion,
    watermark,
    onReveal: handleRevealTimeline,
    onComplete: () => setOpened(true),
  };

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
      style={themeCssVars}
    >
      {/* Falling particles after opening (hidden if prefers-reduced-motion) */}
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
              <ThemeParticleSvg
                type={theme.particles}
                color={theme.particles === "marigold" ? p.color : theme.palette.accentLight}
              />
            </div>
          ))}
        </div>
      )}

      {/* Watermark overlay for opened card (strong on card body, behind z-20 guest greeting) */}
      {watermark && opened && (
        <div
          className={`pointer-events-none ${overlayPos} z-[15] flex items-center justify-center overflow-hidden select-none`}
          aria-hidden="true"
        >
          <div className="rotate-[-32deg] text-[var(--skin-accent-gold)]/22 font-heading text-5xl sm:text-7xl tracking-[0.25em] font-bold whitespace-nowrap border-4 border-[var(--skin-accent-gold)]/22 px-8 py-3">
            PREVIEW • PREVIEW
          </div>
        </div>
      )}

      {/* Selected Theme Opener */}
      {!opened && theme.opener === "Gate" && <GateOpener {...openerProps} />}
      {!opened && theme.opener === "Curtain" && <CurtainOpener {...openerProps} />}
      {!opened && theme.opener === "LotusBloom" && <LotusBloomOpener {...openerProps} />}

      {/* Main Invitation Card */}
      <main
        ref={cardRef}
        className={`relative z-10 w-full max-w-xl rounded-2xl border-2 overflow-hidden px-4 py-6 sm:px-9 sm:py-10 transition-opacity ${
          opened ? "opacity-100" : "absolute opacity-0 pointer-events-none"
        }`}
        style={{
          backgroundColor: "var(--skin-bg-surface)",
          borderColor: "var(--skin-border-gold)",
          color: "var(--skin-text-dark)",
        }}
      >
        {/* Subtle 4-7% tiled background pattern */}
        <TiledPatternBg
          patternStyle={theme.pattern.style}
          opacity={theme.pattern.cardOpacity}
          color="var(--skin-bg-deep)"
        />

        <FiligreeCorner className="w-11 h-11 sm:w-14 sm:h-14 absolute top-2.5 left-2.5 z-10" />
        <FiligreeCorner className="w-11 h-11 sm:w-14 sm:h-14 absolute top-2.5 right-2.5 rotate-90 z-10" />
        <FiligreeCorner className="w-11 h-11 sm:w-14 sm:h-14 absolute bottom-2.5 left-2.5 -rotate-90 z-10" />
        <FiligreeCorner className="w-11 h-11 sm:w-14 sm:h-14 absolute bottom-2.5 right-2.5 rotate-180 z-10" />

        {/* Language Toggle */}
        <div className="relative z-10 flex justify-end mb-2">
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

        <div ref={revealItemsRef} className="relative z-10 space-y-6 text-center">
          {/* Sacred Invocation (text only, geometric motif) */}
          <div data-reveal className="flex flex-col items-center gap-2">
            <p
              className="font-heading text-base sm:text-lg font-semibold"
              style={{ color: "var(--skin-bg-deep)" }}
            >
              {t.blessing}
            </p>
            <ThemeMotif motif={theme.motif} className="w-12 h-12" />
          </div>

          {/* Personalized Guest Greeting (animated first, above watermark) */}
          <section
            ref={greetingRef}
            className="relative z-20 rounded-xl border px-4 py-4"
            style={{
              backgroundColor: "var(--skin-bg-card)",
              borderColor: "var(--skin-accent-gold)",
            }}
          >
            <p
              className="font-heading text-xl sm:text-2xl leading-relaxed"
              style={{ color: "var(--skin-bg-deep)" }}
            >
              <span className="relative inline-block font-bold pb-0.5">
                {guest.name}
                <span
                  ref={underlineRef}
                  className="absolute left-0 right-0 bottom-0 h-[2.5px] origin-left"
                  style={{ backgroundColor: "var(--skin-accent-gold)" }}
                />
              </span>{" "}
              {t.inviteSuffix}
            </p>
          </section>

          <div data-reveal className="flex justify-center">
            <GoldDivider className="w-48 h-5" />
          </div>

          {/* Couple Names & Families in Jharokha Arch Frame */}
          <section data-reveal>
            <JharokhaFrame>
              <div className="space-y-3">
                <h1
                  className="font-heading text-3xl sm:text-4xl leading-tight"
                  style={{ color: "var(--skin-bg-deep)" }}
                >
                  {card.groom}
                </h1>
                <p
                  className="text-sm uppercase tracking-[0.2em] font-semibold"
                  style={{ color: "var(--skin-text-muted)" }}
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
              </div>
            </JharokhaFrame>
          </section>

          <div data-reveal className="flex items-center justify-center gap-3">
            <DiyaMotif className="w-7 h-7" />
            <GoldDivider className="w-40 h-5" />
            <DiyaMotif className="w-7 h-7" />
          </div>

          {/* Event List */}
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

          {/* One-Tap RSVP Block */}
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
