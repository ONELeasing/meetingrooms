import { cn } from "@/lib/cn";
import { formatBaht } from "@/lib/format";
import { roomRentalCost } from "@/lib/pricing";
import {
  START_TIMES,
  computeEnd,
  durationOptions,
  hasConflict,
  startAvailability,
  toMinutes,
} from "@/lib/schedule";
import type { BookedSlot, Room } from "@/types";

const LUNCH = toMinutes("12:00");

export function StartTimePicker({
  room,
  date,
  dayBookings,
  value,
  onChange,
}: {
  room: Room;
  date: string;
  dayBookings: BookedSlot[];
  value: string | null;
  onChange: (start: string) => void;
}) {
  const groups = [
    { label: "ช่วงเช้า", times: START_TIMES.filter((t) => toMinutes(t) < LUNCH) },
    { label: "ช่วงบ่าย – ค่ำ", times: START_TIMES.filter((t) => toMinutes(t) >= LUNCH) },
  ];

  return (
    <div className="space-y-4">
      {groups.map((g) => (
        <div key={g.label}>
          <div className="mb-2 text-xs font-medium text-stone-500">{g.label}</div>
          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-5">
            {g.times.map((t) => {
              const status = startAvailability(room, date, t, dayBookings);
              const selected = value === t;
              const disabled = status !== "available";
              return (
                <button
                  key={t}
                  disabled={disabled}
                  onClick={() => onChange(t)}
                  aria-pressed={selected}
                  className={cn(
                    "h-10 rounded-xl text-sm font-medium tabular-nums transition",
                    selected && "bg-ink text-white shadow-md",
                    !selected && !disabled && "bg-white text-stone-700 ring-1 ring-stone-200 hover:ring-ink",
                    disabled && "cursor-not-allowed bg-stone-100 text-stone-300 line-through decoration-stone-300",
                  )}
                  title={status === "booked" ? "ไม่ว่าง" : status === "past" ? "เลยเวลาแล้ว" : undefined}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function DurationPicker({
  room,
  start,
  dayBookings,
  value,
  onChange,
}: {
  room: Room;
  start: string;
  dayBookings: BookedSlot[];
  value: number | null;
  onChange: (hours: number) => void;
}) {
  const options = durationOptions(room, start);
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {options.map((h) => {
        const end = computeEnd(start, h);
        const conflict = hasConflict(dayBookings, start, end);
        const selected = value === h;
        const isFullDay = h === 8;
        return (
          <button
            key={h}
            disabled={conflict}
            onClick={() => onChange(h)}
            aria-pressed={selected}
            className={cn(
              "rounded-xl px-3 py-2.5 text-left transition",
              selected && "bg-ink text-white shadow-md",
              !selected && !conflict && "bg-white ring-1 ring-stone-200 hover:ring-ink",
              conflict && "cursor-not-allowed bg-stone-100 text-stone-300",
            )}
          >
            <div className="font-semibold">
              {h} ชม.{isFullDay && <span className="ml-1 text-xs font-normal">(เต็มวัน)</span>}
            </div>
            <div className={cn("text-xs tabular-nums", selected ? "text-stone-300" : "text-stone-500", conflict && "text-stone-300")}>
              {conflict ? "ชนกับคิวอื่น" : `ถึง ${end} น. · ฿${formatBaht(roomRentalCost(room, h))}`}
            </div>
          </button>
        );
      })}
    </div>
  );
}
