import dayjs from "dayjs";
import { BUSINESS_HOURS } from "@/config/constants";
import type { BookedSlot, Room } from "@/types";

/** "HH:mm" or "HH:mm:ss" -> minutes since midnight */
export const toMinutes = (time: string): number => {
  const [h, m] = time.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

/** minutes since midnight -> "HH:mm" */
export const fromMinutes = (mins: number): string => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

const OPEN = toMinutes(BUSINESS_HOURS.open);
const CLOSE = toMinutes(BUSINESS_HOURS.close);
const LAST_START = toMinutes(BUSINESS_HOURS.lastStart);
const LUNCH_START = toMinutes(BUSINESS_HOURS.lunchStart);
const LUNCH_END = toMinutes(BUSINESS_HOURS.lunchEnd);

export const OPEN_MINUTES = OPEN;
export const CLOSE_MINUTES = CLOSE;

/** All selectable start times: 08:00, 08:30 … 20:30 */
export const START_TIMES: string[] = (() => {
  const out: string[] = [];
  for (let t = OPEN; t <= LAST_START; t += BUSINESS_HOURS.slotStepMinutes) out.push(fromMinutes(t));
  return out;
})();

/**
 * Hours still bookable from a start time until closing.
 * Legacy rule: if the start is before lunch, the lunch hour is subtracted.
 */
export function maxHoursFrom(start: string): number {
  const s = toMinutes(start);
  let diff = CLOSE - s;
  if (s < LUNCH_START && CLOSE > LUNCH_START) diff -= LUNCH_END - LUNCH_START;
  return Math.max(Math.floor(diff / 60), 0);
}

export const minHoursFor = (room: Pick<Room, "hours"> | undefined) => Math.max(room?.hours || 1, 1);

/** Duration choices (whole hours) for a room and start time */
export function durationOptions(room: Pick<Room, "hours"> | undefined, start: string | null): number[] {
  if (!start) return [];
  const out: number[] = [];
  for (let h = minHoursFor(room); h <= maxHoursFrom(start); h++) out.push(h);
  return out;
}

/**
 * End time for a booking. Legacy rule: a full-day booking (8h) that crosses lunch
 * gets the lunch hour added on top (capped at closing); shorter bookings count lunch.
 */
export function computeEnd(start: string, hours: number): string {
  const s = toMinutes(start);
  let e = s + hours * 60;
  const isFullDay = hours === BUSINESS_HOURS.fullDayHours;
  if (isFullDay && s < LUNCH_END && e > LUNCH_START) {
    e += LUNCH_END - LUNCH_START;
    e = Math.min(e, CLOSE);
  }
  return fromMinutes(e);
}

export const slotDate = (slot: Pick<BookedSlot, "date">) => dayjs(slot.date).format("YYYY-MM-DD");

export function bookingsOn(slots: BookedSlot[] | undefined, date: string): BookedSlot[] {
  return (slots ?? [])
    .filter((b) => slotDate(b) === date)
    .sort((a, b) => toMinutes(a.start_time) - toMinutes(b.start_time));
}

/** true when [start, end) intersects any existing booking of that day */
export function hasConflict(dayBookings: BookedSlot[], start: string, end: string): boolean {
  const s = toMinutes(start);
  const e = toMinutes(end);
  return dayBookings.some((b) => s < toMinutes(b.end_time) && e > toMinutes(b.start_time));
}

/** Start time is in the past (only relevant for today) */
export function isPastStart(date: string, start: string, now = dayjs()): boolean {
  const today = now.format("YYYY-MM-DD");
  if (date < today) return true;
  if (date > today) return false;
  return toMinutes(start) <= now.hour() * 60 + now.minute();
}

export type StartAvailability = "available" | "booked" | "past";

export function startAvailability(
  room: Pick<Room, "hours"> | undefined,
  date: string,
  start: string,
  dayBookings: BookedSlot[],
): StartAvailability {
  if (isPastStart(date, start)) return "past";
  const options = durationOptions(room, start);
  if (options.length === 0) return "booked";
  const ok = options.some((h) => !hasConflict(dayBookings, start, computeEnd(start, h)));
  return ok ? "available" : "booked";
}

/** Booked share of the business day (0..1) — used for availability hints */
export function dayLoad(dayBookings: BookedSlot[]): number {
  const total = CLOSE - OPEN;
  const used = dayBookings.reduce(
    (sum, b) =>
      sum +
      Math.max(0, Math.min(toMinutes(b.end_time), CLOSE) - Math.max(toMinutes(b.start_time), OPEN)),
    0,
  );
  return Math.min(used / total, 1);
}
