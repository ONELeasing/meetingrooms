import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import dayjs from "dayjs";
import {
  START_TIMES,
  bookingsOn,
  computeEnd,
  durationOptions,
  hasConflict,
  isPastStart,
  startAvailability,
} from "@/lib/schedule";
import type { BookedSlot, Room } from "@/types";

/**
 * Date / start / hours selection kept in the URL (?date=&start=&hours=)
 * so it survives refresh, back-navigation and can be shared.
 */
export function useSlotSelection(room: Room | undefined, bookings: BookedSlot[] | undefined) {
  const [params, setParams] = useSearchParams();
  const today = dayjs().format("YYYY-MM-DD");

  const rawDate = params.get("date");
  const date = rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) && rawDate >= today ? rawDate : today;
  const dayBookings = useMemo(() => bookingsOn(bookings, date), [bookings, date]);

  // Ignore a start time from the URL that is unknown, past, or no longer bookable
  const rawStart = params.get("start");
  const start =
    rawStart && START_TIMES.includes(rawStart) && startAvailability(room, date, rawStart, dayBookings) === "available"
      ? rawStart
      : null;
  const rawHours = Number(params.get("hours"));
  const hours = start && durationOptions(room, start).includes(rawHours) ? rawHours : null;
  const end = start && hours ? computeEnd(start, hours) : null;

  const conflict = !!(start && end && hasConflict(dayBookings, start, end));
  const past = !!(start && isPastStart(date, start));
  const isComplete = !!(start && hours && end && !conflict && !past);

  const update = useCallback(
    (next: { date?: string; start?: string | null; hours?: number | null }) => {
      setParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          const set = (k: string, v: string | null | undefined) => (v ? p.set(k, v) : p.delete(k));
          if (next.date !== undefined) set("date", next.date);
          if (next.start !== undefined) set("start", next.start);
          if (next.hours !== undefined) set("hours", next.hours ? String(next.hours) : null);
          return p;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const selectDate = (d: string) => update({ date: d, start: null, hours: null });

  /** Picking a start time pre-selects the shortest duration that fits. */
  const selectStart = (s: string) => {
    const dayB = bookingsOn(bookings, date);
    const firstFit = durationOptions(room, s).find((h) => !hasConflict(dayB, s, computeEnd(s, h)));
    const keep = hours && !hasConflict(dayB, s, computeEnd(s, hours)) && durationOptions(room, s).includes(hours);
    update({ start: s, hours: keep ? hours : (firstFit ?? null) });
  };

  const selectHours = (h: number) => update({ hours: h });

  const query = isComplete ? `?date=${date}&start=${start}&hours=${hours}` : "";

  return { date, start, hours, end, dayBookings, conflict, past, isComplete, selectDate, selectStart, selectHours, query };
}
