import crypto from "node:crypto";
import { Suspense } from "react";
import { connection } from "next/server";
import { AdminClient } from "@/components/admin/AdminClient";
import { listAllCardsForAdmin } from "@/lib/db";

interface AdminPageProps {
  searchParams: Promise<{ secret?: string }>;
}

function verifySecret(provided: string, expected: string): boolean {
  if (!expected || !provided) return false;
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function AdminLoader({ searchParams }: AdminPageProps) {
  await connection();
  const { secret = "" } = await searchParams;
  const expected = process.env.ADMIN_SECRET ?? "";

  if (!expected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--skin-bg-surface)] p-6 text-center">
        <p className="text-sm text-red-700">
          ADMIN_SECRET is not configured in environment variables.
        </p>
      </div>
    );
  }

  if (!verifySecret(secret, expected)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--skin-bg-surface)] p-6">
        <form
          method="GET"
          action="/admin"
          className="w-full max-w-sm rounded-2xl border border-[var(--skin-accent-gold)] bg-[var(--skin-bg-card)] p-6 space-y-4 shadow-sm"
        >
          <h1 className="font-heading text-xl text-[var(--skin-bg-deep)]">
            Admin Access
          </h1>
          <input
            type="password"
            name="secret"
            required
            placeholder="Enter ADMIN_SECRET"
            className="w-full rounded-lg border border-[var(--skin-accent-gold)] bg-white px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[var(--skin-bg-deep)] text-[var(--skin-bg-surface)] text-sm font-semibold cursor-pointer"
          >
            Unlock Admin
          </button>
        </form>
      </div>
    );
  }

  const cards = await listAllCardsForAdmin();
  return <AdminClient initialCards={cards} adminSecret={secret} />;
}

export default function AdminPage({ searchParams }: AdminPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--skin-bg-surface)] text-sm">
          Loading admin...
        </div>
      }
    >
      <AdminLoader searchParams={searchParams} />
    </Suspense>
  );
}
