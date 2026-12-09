import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ManageClient } from "@/components/manage/ManageClient";
import { getCardByHostToken } from "@/lib/db";
import { isFreeLaunchActive } from "@/lib/promo";

interface PageProps {
  params: Promise<{ hostToken: string }>;
}

async function ManageLoader({ params }: PageProps) {
  await connection();
  const { hostToken } = await params;
  const found = await getCardByHostToken(hostToken);

  if (!found) {
    notFound();
  }

  const pricePaise = Number(process.env.CARD_PRICE_PAISE || 100000);
  const priceDisplay = `₹${(pricePaise / 100).toLocaleString("en-IN")}`;
  const freePromo = isFreeLaunchActive();

  return (
    <ManageClient
      initialCard={{ ...found.card, paid: found.card.paid || freePromo }}
      initialGuests={found.guests}
      priceDisplay={priceDisplay}
      freePromoActive={freePromo}
    />
  );
}

export default function ManagePage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--skin-bg-surface)] text-[var(--skin-bg-deep)] text-sm">
          Loading dashboard...
        </div>
      }
    >
      <ManageLoader params={params} />
    </Suspense>
  );
}
