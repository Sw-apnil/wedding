"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLoginForm() {
  const router = useRouter();
  const [secret, setSecret] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Invalid admin secret.");
        setLoading(false);
        return;
      }
      setSecret("");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--skin-bg-surface)] p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border border-[var(--skin-accent-gold)] bg-[var(--skin-bg-card)] p-6 space-y-4 shadow-sm"
      >
        <h1 className="font-heading text-xl text-[var(--skin-bg-deep)]">
          Admin Access
        </h1>
        <input
          type="password"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          required
          autoComplete="current-password"
          placeholder="Enter ADMIN_SECRET"
          className="w-full rounded-lg border border-[var(--skin-accent-gold)] bg-white px-3 py-2 text-sm"
        />
        {error && (
          <p className="text-xs font-semibold text-red-700">{error}</p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-[var(--skin-bg-deep)] text-[var(--skin-bg-surface)] text-sm font-semibold cursor-pointer disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Unlock Admin"}
        </button>
      </form>
    </div>
  );
}
