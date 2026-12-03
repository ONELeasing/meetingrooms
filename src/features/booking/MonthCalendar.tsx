import { useMemo, useState } from "react";
import dayjs from "dayjs";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { bookingsOn, dayLoad } from "@/lib/schedule";
import { cn } from "@/lib/cn";
import type { BookedSlot } from "@/types";

const WEEKDAYS = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];
const MAX_MONTHS_AHEAD = 6;

interface Props {
  value: string | null;
  onChange: (date: string) => void;
  bookings: BookedSlot[] | undefined;
}

/** Month grid date picker; each day shows how busy the room is. */
export function MonthCalendar({ value, onChange, bookings }: Props) {
  const today = dayjs().startOf("day");
  const [month, setMonth] = useState(() => (value ? dayjs(value) : today).startOf("month"));

  const cells = useMemo(() => {
    const start = month.startOf("month");
    const lead = start.day();
    const days = month.daysInMonth();
    const out: (dayjs.Dayjs | null)[] = Array.from({ length: lead }, () => null);
    for (let d = 0; d < days; d++) out.push(start.add(d, "day"));
    while (out.length % 7) out.push(null);
    return out;
  }, [month]);

  const canPrev = month.isAfter(today.startOf("month"));
  const canNext = month.isBefore(today.add(MAX_MONTHS_AHEAD, "month").startOf("month"));

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button
          onClick={() => setMonth((m) => m.subtract(1, "month"))}
          disabled={!canPrev}
          className="grid size-9 place-items-center rounded-full text-stone-600 hover:bg-stone-100 disabled:opacity-30"
          aria-label="เดือนก่อนหน้า"
        >
          <ChevronLeft className="size-5" />
        </button>
        <div className="font-semibold text-ink">{month.locale("th").format("MMMM BBBB")}</div>
        <button
          onClick={() => setMonth((m) => m.add(1, "month"))}
          disabled={!canNext}
          className="grid size-9 place-items-center rounded-full text-stone-600 hover:bg-stone-100 disabled:opacity-30"
          aria-label="เดือนถัดไป"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-stone-400">
        {WEEKDAYS.map((w) => (
          <div key={w} className="py-1">
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const key = d.format("YYYY-MM-DD");
          const past = d.isBefore(today);
          const selected = value === key;
          const isToday = d.isSame(today);
          const load = past ? 0 : dayLoad(bookingsOn(bookings, key));
          const full = load >= 0.95;
          return (
            <button
              key={key}
              disabled={past}
              onClick={() => onChange(key)}
              className={cn(
                "relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm transition",
                past && "text-stone-300",
                !past && !selected && "text-stone-700 hover:bg-stone-100",
                selected && "bg-ink font-semibold text-white shadow-md",
                isToday && !selected && "ring-1 ring-brand-400",
              )}
              aria-pressed={selected}
              aria-label={d.locale("th").format("D MMMM BBBB")}
            >
              {d.date()}
              {!past && load > 0 && (
                <span
                  className={cn(
                    "absolute bottom-1.5 h-1 w-1.5 rounded-full",
                    full ? "w-4 bg-red-400" : load > 0.5 ? "w-3 bg-amber-400" : "bg-brand-400",
                    selected && "opacity-80",
                  )}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-stone-500">
        <span className="flex items-center gap-1.5">
          <span className="h-1 w-1.5 rounded-full bg-brand-400" /> มีการจองบางช่วง
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-1 w-3 rounded-full bg-amber-400" /> ค่อนข้างเต็ม
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-1 w-4 rounded-full bg-red-400" /> เต็ม
        </span>
      </div>
    </div>
  );
}
