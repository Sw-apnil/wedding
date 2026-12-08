import { Suspense } from "react";
import { headers } from "next/headers";
import { connection } from "next/server";
import { AdminClient } from "@/components/admin/AdminClient";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getConfiguredAdminSecret, isAdminAuthenticated } from "@/lib/admin-auth";
import { listAllCardsForAdmin } from "@/lib/db";

async function AdminLoader() {
  await connection();

  if (!getConfiguredAdminSecret()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--skin-bg-surface)] p-6 text-center">
        <div className="max-w-md rounded-2xl border border-red-300 bg-red-50 p-6 space-y-2">
          <h1 className="font-heading text-lg text-red-900">Admin Disabled</h1>
          <p className="text-sm text-red-800">
            <code>ADMIN_SECRET</code> is not configured (must be at least 16 characters). Refusing to start admin routes.
          </p>
        </div>
      </div>
    );
  }

  const hdrs = await headers();
  const authed = await isAdminAuthenticated(hdrs.get("authorization"));
  if (!authed) {
    return <AdminLoginForm />;
  }

  const cards = await listAllCardsForAdmin();
  const stateKey = cards.map((c) => `${c.id}:${c.paid}`).join("|");
  return <AdminClient key={stateKey} initialCards={cards} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--skin-bg-surface)] text-sm">
          Loading admin...
        </div>
      }
    >
      <AdminLoader />
    </Suspense>
  );
}
