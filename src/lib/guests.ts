import { MAX_GUESTS_PER_CARD } from "./types";

export interface ParsedGuestInput {
  name: string;
  phone: string | null;
}

export interface GuestParseResult {
  guests: ParsedGuestInput[];
  duplicateCount: number;
  error: string | null;
}

/**
 * Parses a textarea of lines formatted as `Name` or `Name, phone`.
 * Trims, dedupes, and rejects if count exceeds MAX_GUESTS_PER_CARD (150).
 */
export function parseGuestListText(raw: string, existingCount = 0): GuestParseResult {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const seen = new Set<string>();
  const guests: ParsedGuestInput[] = [];
  let duplicateCount = 0;

  for (const line of lines) {
    const commaIdx = line.indexOf(",");
    let name = line;
    let phone: string | null = null;

    if (commaIdx !== -1) {
      name = line.slice(0, commaIdx).trim();
      const rawPhone = line.slice(commaIdx + 1).trim();
      phone = rawPhone.length > 0 ? rawPhone : null;
    }

    if (!name) continue;

    const dedupeKey = `${name.toLowerCase()}|${(phone ?? "").replace(/\D/g, "")}`;
    if (seen.has(dedupeKey)) {
      duplicateCount += 1;
      continue;
    }
    seen.add(dedupeKey);
    guests.push({ name, phone });
  }

  if (existingCount + guests.length > MAX_GUESTS_PER_CARD) {
    return {
      guests: [],
      duplicateCount,
      error: `Guest limit exceeded: maximum ${MAX_GUESTS_PER_CARD} guests per card (received ${existingCount + guests.length}).`,
    };
  }

  return { guests, duplicateCount, error: null };
}

/**
 * Formats a phone number for wa.me links.
 * Defaults 10-digit Indian mobile numbers to country code 91.
 */
export function normalizeWhatsAppDigits(phone: string | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildWhatsAppShareUrl(params: {
  guestName: string;
  phone: string | null;
  groom: string;
  bride: string;
  inviterFamily: string;
  inviteUrl: string;
}): string {
  const text = `नमस्ते ${params.guestName} जी, ${params.groom} एवं ${params.bride} के शुभ विवाह में ${params.inviterFamily} की ओर से आपको सपरिवार सादर निमंत्रण है। आपका व्यक्तिगत निमंत्रण कार्ड यहाँ देखें: ${params.inviteUrl}`;
  const encoded = encodeURIComponent(text);
  const digits = normalizeWhatsAppDigits(params.phone);
  if (digits) {
    return `https://wa.me/${digits}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}
