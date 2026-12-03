import type { SavedBooking } from "@/types";

/** Downloads an .ics file so the booking can be added to any calendar app. */
export function downloadIcs(b: SavedBooking) {
  const d = b.date.replace(/-/g, "");
  const t = (time: string) => time.slice(0, 5).replace(":", "") + "00";
  const esc = (s: string) => s.replace(/[\\,;]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TEN X//Coffee & Co-Working Space//TH",
    "BEGIN:VEVENT",
    `UID:${b.localId}@tenx-meetingroom`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=Asia/Bangkok:${d}T${t(b.start_time)}`,
    `DTEND;TZID=Asia/Bangkok:${d}T${t(b.end_time)}`,
    `SUMMARY:${esc(`ประชุม ห้อง ${b.title} · TEN X`)}`,
    `DESCRIPTION:${esc(`ผู้จอง ${b.booked_by} · ${b.number_attendees} ท่าน · อ้างอิง ${b.localId}`)}`,
    "LOCATION:TEN X",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `TENX-${b.localId}.ics` });
  a.click();
  URL.revokeObjectURL(url);
}
