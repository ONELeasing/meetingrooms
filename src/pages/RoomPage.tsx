import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock,
  Coins,
  Layers,
  Loader2,
  MessageCircle,
  Phone,
  Sparkles,
  Users,
} from "lucide-react";
import { useAmenities, useRoom, useRoomBookings } from "@/hooks/queries";
import { RoomCover } from "@/features/rooms/RoomCard";
import { MonthCalendar } from "@/features/booking/MonthCalendar";
import { DayTimeline } from "@/features/booking/DayTimeline";
import { DurationPicker, StartTimePicker } from "@/features/booking/TimeSelectors";
import { AmenityShowcase } from "@/features/booking/AmenityList";
import { useSlotSelection } from "@/features/booking/useSlotSelection";
import { Button, buttonClass } from "@/components/ui/Button";
import { Badge, Card, EmptyState, SectionTitle, Skeleton } from "@/components/ui/misc";
import { CONTACT, SIZE_LABEL } from "@/config/constants";
import { cleanText, formatBaht, formatThaiDate, hhmm } from "@/lib/format";
import { roomRentalCost } from "@/lib/pricing";
import { getErrorMessage } from "@/api/client";

export function RoomPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: room, isLoading, isError, error, refetch } = useRoom(id);
  const { data: bookings, isLoading: loadingBookings } = useRoomBookings(id);
  const { data: amenities } = useAmenities();
  const sel = useSlotSelection(room, bookings);

  if (isLoading) return <RoomPageSkeleton />;

  if (isError || !room) {
    return (
      <div className="container-page py-10">
        <EmptyState
          title={isError ? "โหลดข้อมูลห้องไม่สำเร็จ" : "ไม่พบห้องประชุมนี้"}
          description={isError ? getErrorMessage(error) : "ห้องอาจถูกปิดให้บริการแล้ว"}
          action={
            <div className="flex gap-2">
              <Link to="/" className={buttonClass("secondary")}>
                กลับหน้าห้องประชุม
              </Link>
              {isError && <Button onClick={() => refetch()}>ลองใหม่</Button>}
            </div>
          }
        />
      </div>
    );
  }

  const price = sel.hours ? roomRentalCost(room, sel.hours) : null;
  const goCheckout = () => navigate(`/rooms/${room.id}/book${sel.query}`);

  return (
    <div className="container-page pb-24 pt-6 sm:py-8">
      <Link to="/" className="mb-4 inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-ink">
        <ArrowLeft className="size-4" /> ห้องประชุมทั้งหมด
      </Link>

      {/* Mobile order: summary → slot picker → amenities/contact. Desktop: picker in a sticky right column. */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_440px]">
        {/* ---------- Room summary ---------- */}
        <div className="space-y-8 lg:col-start-1 lg:row-start-1">
          <div className="overflow-hidden rounded-3xl bg-stone-100 shadow-soft">
            <RoomCover room={room} className="aspect-[16/10] w-full object-cover" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand">{SIZE_LABEL[room.size] ?? room.size}</Badge>
              {room.floor ? <Badge>ชั้น {room.floor}</Badge> : null}
            </div>
            <h1 className="mt-3 text-3xl font-semibold text-ink">{room.title}</h1>
            {room.description && <p className="mt-2 text-stone-600">{room.description}</p>}

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { icon: Users, label: "รองรับ", value: `${room.capacity} ที่นั่ง` },
                { icon: Clock, label: "จองขั้นต่ำ", value: `${room.hours} ชั่วโมง` },
                { icon: Coins, label: `ราคา ${room.hours} ชม.`, value: `฿${formatBaht(room.price)}` },
                { icon: Layers, label: "ชม. ถัดไป", value: `฿${formatBaht(room.next_hour_price)}` },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="rounded-2xl bg-white p-4 ring-1 ring-stone-200/70">
                  <Icon className="size-5 text-brand-600" />
                  <div className="mt-2 text-xs text-stone-500">{label}</div>
                  <div className="font-semibold text-ink">{value}</div>
                </div>
              ))}
            </div>

            {cleanText(room.service) && (
              <div className="mt-4 flex items-start gap-2 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200/60">
                <Sparkles className="mt-0.5 size-4 shrink-0" />
                <div>
                  <div className="font-medium">โปรโมชั่น</div>
                  {room.service}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ---------- Amenities & contact ---------- */}
        <div className="order-3 space-y-8 lg:order-none lg:col-start-1 lg:row-start-2">
          {amenities && amenities.length > 0 && (
            <section>
              <h2 className="mb-1 text-lg font-semibold text-ink">สิ่งอำนวยความสะดวก</h2>
              <p className="mb-4 text-sm text-stone-500">เลือกเพิ่มได้ในขั้นตอนการจอง · ค่ามัดจำได้คืนหลังคืนห้อง</p>
              <AmenityShowcase amenities={amenities} />
            </section>
          )}

          <Card className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div>
              <div className="font-semibold text-ink">มีคำถามก่อนจอง?</div>
              <div className="text-sm text-stone-500">ติดต่อเจ้าหน้าที่ได้ทุกวัน 08:00 – 22:00 น.</div>
            </div>
            <div className="flex gap-2">
              <a href={`tel:${CONTACT.phone}`} className={buttonClass("secondary", "sm")}>
                <Phone className="size-4" /> {CONTACT.phoneDisplay}
              </a>
              <a href={CONTACT.lineUrl} target="_blank" rel="noreferrer" className={buttonClass("secondary", "sm")}>
                <MessageCircle className="size-4" /> LINE
              </a>
            </div>
          </Card>
        </div>

        {/* ---------- Slot picker ---------- */}
        <aside
          id="booking"
          className="order-2 lg:order-none lg:sticky lg:top-20 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start"
        >
          <Card className="p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-ink">เลือกวันและเวลา</h2>
              {loadingBookings && (
                <span className="flex items-center gap-1.5 text-xs text-stone-500">
                  <Loader2 className="size-3.5 animate-spin" /> กำลังโหลดคิว
                </span>
              )}
            </div>

            <div className="space-y-7">
              <section>
                <SectionTitle step={1} title="วันที่" subtitle={formatThaiDate(sel.date, "dddd D MMMM BBBB")} />
                <MonthCalendar value={sel.date} onChange={sel.selectDate} bookings={bookings} />
              </section>

              <section>
                <SectionTitle
                  step={2}
                  title="เวลาเริ่ม"
                  subtitle={
                    sel.dayBookings.length
                      ? `ไม่ว่าง: ${sel.dayBookings.map((b) => `${hhmm(b.start_time)}–${hhmm(b.end_time)}`).join(", ")}`
                      : "ว่างทั้งวัน"
                  }
                />
                <div className="mb-4">
                  <DayTimeline
                    bookings={sel.dayBookings}
                    selection={sel.start && sel.end ? { start: sel.start, end: sel.end } : null}
                  />
                </div>
                <StartTimePicker
                  room={room}
                  date={sel.date}
                  dayBookings={sel.dayBookings}
                  value={sel.start}
                  onChange={sel.selectStart}
                />
              </section>

              {sel.start && (
                <section className="animate-fade-up">
                  <SectionTitle step={3} title="ระยะเวลา" subtitle="จอง 8 ชม. = เต็มวัน (ไม่นับพักเที่ยง)" />
                  <DurationPicker
                    room={room}
                    start={sel.start}
                    dayBookings={sel.dayBookings}
                    value={sel.hours}
                    onChange={sel.selectHours}
                  />
                </section>
              )}
            </div>

            <div className="mt-6 hidden border-t border-stone-100 pt-5 sm:block">
              <SelectionSummary
                ready={sel.isComplete}
                date={sel.date}
                start={sel.start}
                end={sel.end}
                hours={sel.hours}
                price={price}
              />
              <Button size="lg" className="mt-4 w-full" disabled={!sel.isComplete} onClick={goCheckout}>
                ดำเนินการต่อ <ArrowRight className="size-4" />
              </Button>
            </div>
          </Card>
        </aside>
      </div>

      {/* Mobile sticky CTA (sits above the bottom nav) */}
      <div className="fixed inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom))] z-30 border-t border-stone-200 bg-white/95 px-4 py-3 backdrop-blur sm:hidden">
        <div className="flex items-center justify-between gap-3">
          <SelectionSummary
            compact
            ready={sel.isComplete}
            date={sel.date}
            start={sel.start}
            end={sel.end}
            hours={sel.hours}
            price={price}
          />
          <Button disabled={!sel.isComplete} onClick={goCheckout}>
            จองเลย <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function SelectionSummary({
  ready,
  date,
  start,
  end,
  hours,
  price,
  compact,
}: {
  ready: boolean;
  date: string;
  start: string | null;
  end: string | null;
  hours: number | null;
  price: number | null;
  compact?: boolean;
}) {
  if (!ready) {
    return (
      <div className="flex items-center gap-2 text-sm text-stone-500">
        <CalendarDays className="size-4" /> {start ? "เลือกระยะเวลา" : "เลือกเวลาเริ่มต้น"}
      </div>
    );
  }
  if (compact) {
    return (
      <div className="min-w-0">
        <div className="truncate text-xs text-stone-500">
          {formatThaiDate(date, "D MMM")} · {start}–{end}
        </div>
        <div className="font-semibold text-ink">฿{formatBaht(price)}</div>
      </div>
    );
  }
  return (
    <div className="flex items-end justify-between">
      <div className="text-sm">
        <div className="font-medium text-ink">{formatThaiDate(date, "ddd D MMM BBBB")}</div>
        <div className="text-stone-500 tabular-nums">
          {start} – {end} น. · {hours} ชม.
        </div>
      </div>
      <div className="text-right">
        <div className="text-xs text-stone-500">ค่าห้อง</div>
        <div className="text-xl font-semibold text-ink">฿{formatBaht(price)}</div>
      </div>
    </div>
  );
}

function RoomPageSkeleton() {
  return (
    <div className="container-page grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_440px]">
      <div className="space-y-4">
        <Skeleton className="aspect-[16/10] w-full rounded-3xl" />
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <Skeleton className="h-[520px] rounded-3xl" />
    </div>
  );
}
