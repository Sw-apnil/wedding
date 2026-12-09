import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { InviteLanguage, WeddingEvent } from "./types";
import { MAX_GUESTS_PER_CARD } from "./types";
import { DEFAULT_THEME_ID } from "./themes";
import { isFreeLaunchActive } from "./promo";

export interface CardRecord {
  id: string;
  host_token: string;
  groom: string;
  bride: string;
  groom_family: string;
  bride_family: string;
  language: InviteLanguage;
  theme_id: string;
  events: WeddingEvent[];
  paid: boolean;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  created_at: string;
}

export interface GuestRecord {
  id: string;
  card_id: string;
  slug: string;
  name: string;
  phone: string | null;
  opened_at: string | null;
  rsvp: "yes" | "no" | null;
  head_count: number | null;
}

export interface CardWithCounts extends CardRecord {
  guest_count: number;
  opened_count: number;
  rsvp_yes_count: number;
}

function randomSlug(length = 10): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Local JSON store fallback when SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not yet configured
const LOCAL_DB_PATH = path.join(process.cwd(), ".data", "local-db.json");

interface LocalStore {
  cards: CardRecord[];
  guests: GuestRecord[];
}

function readLocalStore(): LocalStore {
  try {
    if (!fs.existsSync(LOCAL_DB_PATH)) {
      return { cards: [], guests: [] };
    }
    const raw = fs.readFileSync(LOCAL_DB_PATH, "utf8");
    return JSON.parse(raw) as LocalStore;
  } catch (err) {
    console.error("readLocalStore error:", err);
    return { cards: [], guests: [] };
  }
}

function writeLocalStore(store: LocalStore): void {
  const dir = path.dirname(LOCAL_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(store, null, 2), "utf8");
}

export async function createCardWithGuests(input: {
  groom: string;
  bride: string;
  groom_family: string;
  bride_family: string;
  language: InviteLanguage;
  theme_id?: string;
  events: WeddingEvent[];
  guests: { name: string; phone: string | null }[];
}): Promise<{ card: CardRecord; guests: GuestRecord[] }> {
  if (input.guests.length > MAX_GUESTS_PER_CARD) {
    throw new Error(`Maximum ${MAX_GUESTS_PER_CARD} guests allowed per card`);
  }

  const hostToken = randomSlug(24);
  const themeId = input.theme_id || DEFAULT_THEME_ID;
  const initialPaid = isFreeLaunchActive();
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    const store = readLocalStore();
    const card: CardRecord = {
      id: crypto.randomUUID(),
      host_token: hostToken,
      groom: input.groom,
      bride: input.bride,
      groom_family: input.groom_family,
      bride_family: input.bride_family,
      language: input.language,
      theme_id: themeId,
      events: input.events,
      paid: initialPaid,
      razorpay_order_id: null,
      razorpay_payment_id: null,
      created_at: new Date().toISOString(),
    };
    const guestRows: GuestRecord[] = input.guests.map((g) => ({
      id: crypto.randomUUID(),
      card_id: card.id,
      slug: randomSlug(10),
      name: g.name,
      phone: g.phone,
      opened_at: null,
      rsvp: null,
      head_count: null,
    }));
    store.cards.push(card);
    store.guests.push(...guestRows);
    writeLocalStore(store);
    return { card, guests: guestRows };
  }

  const { data: cardData, error: cardErr } = await supabase
    .from("cards")
    .insert({
      host_token: hostToken,
      groom: input.groom,
      bride: input.bride,
      groom_family: input.groom_family,
      bride_family: input.bride_family,
      language: input.language,
      theme_id: themeId,
      events: input.events,
      paid: initialPaid,
    })
    .select("*")
    .single();

  if (cardErr || !cardData) {
    throw new Error(cardErr?.message || "Failed to create card");
  }

  const card = cardData as CardRecord;

  if (input.guests.length === 0) {
    return { card, guests: [] };
  }

  const guestInserts = input.guests.map((g) => ({
    card_id: card.id,
    slug: randomSlug(10),
    name: g.name,
    phone: g.phone,
  }));

  const { data: guestsData, error: guestsErr } = await supabase
    .from("guests")
    .insert(guestInserts)
    .select("*");

  if (guestsErr || !guestsData) {
    throw new Error(guestsErr?.message || "Failed to insert guests");
  }

  return { card, guests: guestsData as GuestRecord[] };
}

export async function getCardByHostToken(
  hostToken: string
): Promise<{ card: CardRecord; guests: GuestRecord[] } | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const store = readLocalStore();
    const card = store.cards.find((c) => c.host_token === hostToken);
    if (!card) return null;
    const guests = store.guests.filter((g) => g.card_id === card.id);
    return { card, guests };
  }

  const { data: card, error: cardErr } = await supabase
    .from("cards")
    .select("*")
    .eq("host_token", hostToken)
    .maybeSingle();

  if (cardErr || !card) return null;

  const { data: guests, error: guestsErr } = await supabase
    .from("guests")
    .select("*")
    .eq("card_id", card.id);

  if (guestsErr) return null;
  return { card: card as CardRecord, guests: (guests ?? []) as GuestRecord[] };
}

export async function getCardById(cardId: string): Promise<CardRecord | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const store = readLocalStore();
    return store.cards.find((c) => c.id === cardId) ?? null;
  }

  const { data, error } = await supabase
    .from("cards")
    .select("*")
    .eq("id", cardId)
    .maybeSingle();

  if (error || !data) return null;
  return data as CardRecord;
}

export async function getGuestByCardAndSlug(
  cardId: string,
  slug: string
): Promise<{ card: CardRecord; guest: GuestRecord } | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const store = readLocalStore();
    const card = store.cards.find((c) => c.id === cardId);
    if (!card) return null;
    const guest = store.guests.find((g) => g.card_id === cardId && g.slug === slug);
    if (!guest) return null;
    return { card, guest };
  }

  const { data: card, error: cardErr } = await supabase
    .from("cards")
    .select("*")
    .eq("id", cardId)
    .maybeSingle();

  if (cardErr || !card) return null;

  const { data: guest, error: guestErr } = await supabase
    .from("guests")
    .select("*")
    .eq("card_id", cardId)
    .eq("slug", slug)
    .maybeSingle();

  if (guestErr || !guest) return null;
  return { card: card as CardRecord, guest: guest as GuestRecord };
}

export async function getGuestWithCardBySlug(
  slug: string
): Promise<{ card: CardRecord; guest: GuestRecord } | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const store = readLocalStore();
    const guest = store.guests.find((g) => g.slug === slug);
    if (!guest) return null;
    const card = store.cards.find((c) => c.id === guest.card_id);
    if (!card) return null;
    return { card, guest };
  }

  const { data: guest, error: guestErr } = await supabase
    .from("guests")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (guestErr || !guest) return null;

  const { data: card, error: cardErr } = await supabase
    .from("cards")
    .select("*")
    .eq("id", (guest as GuestRecord).card_id)
    .maybeSingle();

  if (cardErr || !card) return null;
  return { card: card as CardRecord, guest: guest as GuestRecord };
}

export async function markGuestOpened(guestId: string): Promise<void> {
  const now = new Date().toISOString();
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const store = readLocalStore();
    const g = store.guests.find((item) => item.id === guestId);
    if (g && !g.opened_at) {
      g.opened_at = now;
      writeLocalStore(store);
    }
    return;
  }

  await supabase
    .from("guests")
    .update({ opened_at: now })
    .eq("id", guestId)
    .is("opened_at", null);
}

export async function updateGuestRsvp(
  slug: string,
  rsvp: "yes" | "no",
  headCount: number
): Promise<GuestRecord | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const store = readLocalStore();
    const g = store.guests.find((item) => item.slug === slug);
    if (!g) return null;
    g.rsvp = rsvp;
    g.head_count = rsvp === "yes" ? headCount : 1;
    if (!g.opened_at) g.opened_at = new Date().toISOString();
    writeLocalStore(store);
    return g;
  }

  const { data, error } = await supabase
    .from("guests")
    .update({
      rsvp,
      head_count: rsvp === "yes" ? headCount : 1,
    })
    .eq("slug", slug)
    .select("*")
    .maybeSingle();

  if (error || !data) return null;
  return data as GuestRecord;
}

export async function updateCardDetails(
  hostToken: string,
  updates: {
    groom: string;
    bride: string;
    groom_family: string;
    bride_family: string;
    language: InviteLanguage;
    theme_id?: string;
    events: WeddingEvent[];
  }
): Promise<CardRecord | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const store = readLocalStore();
    const card = store.cards.find((c) => c.host_token === hostToken);
    if (!card) return null;
    Object.assign(card, updates);
    writeLocalStore(store);
    return card;
  }

  const { data, error } = await supabase
    .from("cards")
    .update(updates)
    .eq("host_token", hostToken)
    .select("*")
    .maybeSingle();

  if (error || !data) return null;
  return data as CardRecord;
}

export async function addGuestsToCard(
  hostToken: string,
  newGuests: { name: string; phone: string | null }[]
): Promise<GuestRecord[]> {
  const found = await getCardByHostToken(hostToken);
  if (!found) throw new Error("Card not found");
  if (found.guests.length + newGuests.length > MAX_GUESTS_PER_CARD) {
    throw new Error(`Maximum ${MAX_GUESTS_PER_CARD} guests allowed per card`);
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const store = readLocalStore();
    const rows: GuestRecord[] = newGuests.map((g) => ({
      id: crypto.randomUUID(),
      card_id: found.card.id,
      slug: randomSlug(10),
      name: g.name,
      phone: g.phone,
      opened_at: null,
      rsvp: null,
      head_count: null,
    }));
    store.guests.push(...rows);
    writeLocalStore(store);
    return rows;
  }

  const inserts = newGuests.map((g) => ({
    card_id: found.card.id,
    slug: randomSlug(10),
    name: g.name,
    phone: g.phone,
  }));

  const { data, error } = await supabase.from("guests").insert(inserts).select("*");
  if (error || !data) throw new Error(error?.message || "Failed to add guests");
  return data as GuestRecord[];
}

export async function setCardRazorpayOrder(cardId: string, orderId: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const store = readLocalStore();
    const card = store.cards.find((c) => c.id === cardId);
    if (card) {
      card.razorpay_order_id = orderId;
      writeLocalStore(store);
    }
    return;
  }

  await supabase
    .from("cards")
    .update({ razorpay_order_id: orderId })
    .eq("id", cardId);
}

export async function markCardPaidIdempotent(
  cardId: string,
  orderId: string | null,
  paymentId: string | null
): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const store = readLocalStore();
    const card = store.cards.find((c) => c.id === cardId);
    if (!card) return false;
    if (card.paid && card.razorpay_payment_id === paymentId) {
      return true;
    }
    card.paid = true;
    if (orderId) card.razorpay_order_id = orderId;
    if (paymentId) card.razorpay_payment_id = paymentId;
    writeLocalStore(store);
    return true;
  }

  const { data: existing } = await supabase
    .from("cards")
    .select("id, paid, razorpay_payment_id")
    .eq("id", cardId)
    .maybeSingle();

  if (!existing) return false;
  if (existing.paid && existing.razorpay_payment_id === paymentId) {
    return true;
  }

  const { error } = await supabase
    .from("cards")
    .update({
      paid: true,
      ...(orderId ? { razorpay_order_id: orderId } : {}),
      ...(paymentId ? { razorpay_payment_id: paymentId } : {}),
    })
    .eq("id", cardId);

  return !error;
}

export async function listAllCardsForAdmin(): Promise<CardWithCounts[]> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const store = readLocalStore();
    return [...store.cards]
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((card) => {
        const cardGuests = store.guests.filter((g) => g.card_id === card.id);
        return {
          ...card,
          guest_count: cardGuests.length,
          opened_count: cardGuests.filter((g) => Boolean(g.opened_at)).length,
          rsvp_yes_count: cardGuests.filter((g) => g.rsvp === "yes").length,
        };
      });
  }

  const { data: cards, error: cardsErr } = await supabase
    .from("cards")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (cardsErr) {
    throw new Error(`Failed to list cards: ${cardsErr.message}`);
  }
  if (!cards) return [];

  const { data: guests, error: guestsErr } = await supabase
    .from("guests")
    .select("card_id, opened_at, rsvp");

  if (guestsErr) {
    throw new Error(`Failed to list guests: ${guestsErr.message}`);
  }

  const guestList = (guests ?? []) as Pick<GuestRecord, "card_id" | "opened_at" | "rsvp">[];

  return (cards as CardRecord[]).map((card) => {
    const cg = guestList.filter((g) => g.card_id === card.id);
    return {
      ...card,
      guest_count: cg.length,
      opened_count: cg.filter((g) => Boolean(g.opened_at)).length,
      rsvp_yes_count: cg.filter((g) => g.rsvp === "yes").length,
    };
  });
}

export async function adminSetCardPaid(cardId: string, paid: boolean): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const store = readLocalStore();
    const card = store.cards.find((c) => c.id === cardId);
    if (!card) return false;
    card.paid = paid;
    writeLocalStore(store);
    return true;
  }

  const { error } = await supabase.from("cards").update({ paid }).eq("id", cardId);
  return !error;
}
