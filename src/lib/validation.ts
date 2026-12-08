const ALLOWED_MAP_HOSTS = new Set([
  "maps.google.com",
  "www.google.com",
  "google.com",
  "maps.app.goo.gl",
  "goo.gl",
]);

/**
 * Validates that a map URL uses https and points to a Google Maps host or short link.
 * Returns the trimmed URL if valid, or null if invalid.
 */
export function validateGoogleMapsUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    if (!ALLOWED_MAP_HOSTS.has(host)) return null;
    if ((host === "www.google.com" || host === "google.com") && !parsed.pathname.startsWith("/maps")) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}
