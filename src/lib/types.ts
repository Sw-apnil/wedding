export type InviteLanguage = "hi" | "en";

export interface WeddingEvent {
  name: string;
  date: string;
  time: string;
  venue: string;
  map_url: string;
}

export interface WeddingCardData {
  id: string;
  groom: string;
  bride: string;
  groom_family: string;
  bride_family: string;
  language: InviteLanguage;
  theme_id?: string;
  events: WeddingEvent[];
  paid: boolean;
}

export interface GuestInviteData {
  slug: string;
  name: string;
  rsvp: "yes" | "no" | null;
  head_count: number | null;
}

export const MAX_GUESTS_PER_CARD = 150;
