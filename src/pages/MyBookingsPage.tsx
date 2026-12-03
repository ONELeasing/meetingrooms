import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import dayjs from "dayjs";
import { CalendarX2, ChevronRight, Clock, Trash2, User, Users } from "lucide-react";
import { loadBookings, removeBooking } from "@/lib/bookingHistory";
import { priceBreakdown } from "@/lib/pricing";
import { formatBaht, formatThaiDate, hhmm } from "@/lib/format";
import { buttonClass } from "@/components/ui/Button";
import { Badge, Card, EmptyState } from "@/components/ui/misc";
import { cn } from "@/lib/cn";
import type { SavedBooking } from "@/types";

export function MyBookingsPage() {
  const [list, setList] = useState<SavedBooking[]>(() => loadBookings());
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");

  const { upcoming, past } = useMemo(() => {
    const now = dayjs().format("YYYY-MM-DD HH:mm");
    const key = (b: SavedBooking) => `${b.date} ${hhmm(b.end_time)}`;
    const sorted = [...list].sort((a, b) => key(a).localeCompare(key(b)));
    return {
      upcoming: sorted.filter((b) => key(b) >= now),
      past: sorted.filter((b) => key(b) < now).reverse(),
    };
  }, [list]);

  const shown = tab === "upcoming" ? upcoming : past;

  return (
    <div className="container-page max-w-3xl py-8">
      <h1 className="text-2xl font-semibold text-ink sm:text-3xl">การจองของฉัน</h1>
      <p className="mt-1 text-sm text-stone-500">รายการที่จองจากอุปกรณ์นี้</p>

      <div className="mt-6 inline-flex rounded-xl bg-stone-100 p-1">
        {(
          [
            ["upcoming", `กำลังจะมาถึง (${upcoming.length})`],
            ["past", `ที่ผ่านมา (${past.length})`],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition",
              tab === k ? "bg-white text-ink shadow-sm" : "text-stone-500 hover:text-ink",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-3">
        {shown.length === 0 ? (
          <Card>
            <EmptyState
              icon={<CalendarX2 className="size-6" />}
              title={tab === "upcoming" ? "ยังไม่มีการจองที่กำลังจะมาถึง" : "ยังไม่มีประวัติการจอง"}
              description="เลือกห้องที่ต้องการแล้วจองได้ในไม่กี่ขั้นตอน"
              action={
                <Link to="/" className={buttonClass("primary")}>
                  จองห้องประชุม
                </Link>
              }
            />
          </Card>
        ) : (
          shown.map((b) => {
            const total = priceBreakdown({
              room: b,
              hours: b.hoursBooked,
              amenities: b.amenities,
              food: b.food_and_drinks,
              attendees: b.number_attendees,
              discountPercent: b.discount,
            }).total;
            const isToday = b.date === dayjs().format("YYYY-MM-DD");
            return (
              <Card key={b.localId} className="group flex items-stretch overflow-hidden transition hover:shadow-lift">
                <div className="flex w-20 shrink-0 flex-col items-center justify-center bg-ink text-white">
                  <div className="text-xs text-brand-300">{formatThaiDate(b.date, "MMM")}</div>
                  <div className="text-2xl font-semibold">{dayjs(b.date).date()}</div>
                  <div className="text-[11px] text-stone-400">{formatThaiDate(b.date, "ddd")}</div>
                </div>
                <Link to={`/bookings/${b.localId}`} className="flex min-w-0 flex-1 items-center gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-semibold text-ink">{b.title}</span>
                      {isToday && tab === "upcoming" && <Badge tone="success">วันนี้</Badge>}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-sm text-stone-500">
                      <span className="flex items-center gap-1 tabular-nums">
                        <Clock className="size-3.5" /> {hhmm(b.start_time)}–{hhmm(b.end_time)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="size-3.5" /> {b.number_attendees} ท่าน
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="size-3.5" /> {b.booked_by}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-ink">฿{formatBaht(total)}</div>
                    <ChevronRight className="ml-auto size-4 text-stone-400 transition group-hover:translate-x-0.5" />
                  </div>
                </Link>
                {tab === "past" && (
                  <button
                    onClick={() => {
                      removeBooking(b.localId);
                      setList(loadBookings());
                    }}
                    className="px-3 text-stone-300 hover:text-red-500"
                    aria-label="ลบออกจากประวัติบนอุปกรณ์นี้"
                    title="ลบออกจากประวัติบนอุปกรณ์นี้"
                  >
                    <Trash2 className="size-4" />
                  </button>
                )}
              </Card>
            );
          })
        )}
      </div>

      <p className="mt-6 text-center text-xs text-stone-400">
        * รายการนี้เก็บไว้บนเบราว์เซอร์ของอุปกรณ์นี้เท่านั้น การลบออกจากประวัติไม่ได้ยกเลิกการจอง — หากต้องการยกเลิก กรุณาติดต่อเจ้าหน้าที่
      </p>
    </div>
  );
}
