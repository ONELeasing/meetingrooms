import { CLOSE_MINUTES, OPEN_MINUTES, toMinutes } from "@/lib/schedule";
import { hhmm } from "@/lib/format";
import type { BookedSlot } from "@/types";

const SPAN = CLOSE_MINUTES - OPEN_MINUTES;
const pct = (mins: number) => `${((Math.min(Math.max(mins, OPEN_MINUTES), CLOSE_MINUTES) - OPEN_MINUTES) / SPAN) * 100}%`;
const width = (a: number, b: number) =>
  `${((Math.min(b, CLOSE_MINUTES) - Math.max(a, OPEN_MINUTES)) / SPAN) * 100}%`;

/** Horizontal 08:00–22:00 bar: booked blocks + the user's current selection. */
export function DayTimeline({
  bookings,
  selection,
}: {
  bookings: BookedSlot[];
  selection?: { start: string; end: string } | null;
}) {
  const ticks = [8, 10, 12, 14, 16, 18, 20, 22];
  return (
    <div>
      <div className="relative h-9 overflow-hidden rounded-xl bg-emerald-50 ring-1 ring-emerald-100">
        {bookings.map((b) => (
          <div
            key={b.id}
            className="absolute inset-y-0 bg-[repeating-linear-gradient(135deg,var(--color-stone-300)_0_6px,var(--color-stone-200)_6px_12px)]"
            style={{ left: pct(toMinutes(b.start_time)), width: width(toMinutes(b.start_time), toMinutes(b.end_time)) }}
            title={`ไม่ว่าง ${hhmm(b.start_time)}–${hhmm(b.end_time)}`}
          />
        ))}
        {selection && (
          <div
            className="absolute inset-y-1 rounded-lg bg-ink/90 ring-2 ring-white transition-all"
            style={{
              left: pct(toMinutes(selection.start)),
              width: width(toMinutes(selection.start), toMinutes(selection.end)),
            }}
          />
        )}
      </div>
      <div className="relative mt-1 h-4 text-[10px] text-stone-400">
        {ticks.map((h) => (
          <span key={h} className="absolute -translate-x-1/2" style={{ left: pct(h * 60) }}>
            {String(h).padStart(2, "0")}
          </span>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-stone-500">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-emerald-100 ring-1 ring-emerald-200" /> ว่าง
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-stone-300" /> ไม่ว่าง
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-ink" /> ช่วงที่คุณเลือก
        </span>
      </div>
    </div>
  );
}
