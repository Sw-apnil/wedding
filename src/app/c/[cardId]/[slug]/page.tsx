import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { GuestCardClient } from "@/components/invite/GuestCardClient";
import { getGuestByCardAndSlug, markGuestOpened } from "@/lib/db";
import { isFreeLaunchActive } from "@/lib/promo";

interface PageProps {
  params: Promise<{ cardId: string; slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { cardId, slug } = await params;
  const found = await getGuestByCardAndSlug(cardId, slug);
  if (!found) {
    return { title: "Wedding Invitation" };
  }

  const { card, guest } = found;
  const title =
    card.language === "en"
      ? `${guest.name} ji, aap aamantrit hain — ${card.groom} & ${card.bride}`
      : `${guest.name} जी, आप सपरिवार आमंत्रित हैं — ${card.groom} एवं ${card.bride}`;

  const description = `शुभ विवाह निमंत्रण • ${card.groom_family} एवं ${card.bride_family}`;
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "";
  const ogImageUrl = `${baseUrl}/api/og/${encodeURIComponent(slug)}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

async function GuestCardLoader({ params }: PageProps) {
  await connection();
  const { cardId, slug } = await params;
  const found = await getGuestByCardAndSlug(cardId, slug);

  if (!found) {
    notFound();
  }

  await markGuestOpened(found.guest.id);

  return (
    <GuestCardClient
      card={{
        id: found.card.id,
        groom: found.card.groom,
        bride: found.card.bride,
        groom_family: found.card.groom_family,
        bride_family: found.card.bride_family,
        language: found.card.language,
        theme_id: found.card.theme_id,
        events: found.card.events,
        paid: found.card.paid || isFreeLaunchActive(),
      }}
      guest={{
        slug: found.guest.slug,
        name: found.guest.name,
        rsvp: found.guest.rsvp,
        head_count: found.guest.head_count,
      }}
    />
  );
}

export default function GuestCardPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen flex items-center justify-center text-sm"
          style={{
            backgroundColor: "var(--skin-bg-deep)",
            color: "var(--skin-accent-gold-light)",
          }}
        >
          ॥ श्री गणेशाय नमः ॥
        </div>
      }
    >
      <GuestCardLoader params={params} />
    </Suspense>
  );
}
