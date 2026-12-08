import type { WeddingEvent } from "./types";

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function parseEventDateTime(dateStr: string, timeStr: string): { start: string; end: string } {
  const now = new Date();
  const parsedDate = new Date(`${dateStr} ${timeStr}`);
  const startDate = Number.isNaN(parsedDate.getTime())
    ? new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14, 18, 0, 0)
    : parsedDate;

  const endDate = new Date(startDate.getTime() + 3 * 60 * 60 * 1000);

  const fmt = (d: Date) => {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
  };

  return { start: fmt(startDate), end: fmt(endDate) };
}

export function generateIcsContent(event: WeddingEvent, coupleTitle: string): string {
  const { start, end } = parseEventDateTime(event.date, event.time);
  const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}@shubhnimantran`;
  const summary = escapeIcsText(`${event.name} — ${coupleTitle}`);
  const location = escapeIcsText(event.venue);
  const description = escapeIcsText(
    `${event.name}\nDate: ${event.date}\nTime: ${event.time}\nVenue: ${event.venue}${event.map_url ? `\nMap: ${event.map_url}` : ""}`
  );

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Shubh Nimantran//Hindu Wedding Invite//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${start}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${summary}`,
    `LOCATION:${location}`,
    `DESCRIPTION:${description}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadEventIcs(event: WeddingEvent, coupleTitle: string): void {
  const ics = generateIcsContent(event, coupleTitle);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const safeName = event.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "wedding-event";
  link.href = url;
  link.download = `${safeName}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
