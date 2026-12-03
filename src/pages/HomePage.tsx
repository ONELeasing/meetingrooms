import { useMemo, useState } from "react";
import { Building2, Clock4, RefreshCw, SearchX, ShieldCheck, Users, Zap } from "lucide-react";
import { useRooms } from "@/hooks/queries";
import { RoomCard, RoomCardSkeleton } from "@/features/rooms/RoomCard";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/misc";
import { ROOM_SIZES } from "@/config/constants";
import { getErrorMessage } from "@/api/client";
import { cn } from "@/lib/cn";

const GUEST_FILTERS = [
  { value: 0, label: "ไม่ระบุ" },
  { value: 4, label: "1–4 คน" },
  { value: 8, label: "5–8 คน" },
  { value: 15, label: "9–15 คน" },
  { value: 16, label: "16+ คน" },
];

export function HomePage() {
  const { data: rooms, isLoading, isError, error, refetch, isFetching } = useRooms();
  const [size, setSize] = useState<string>("All");
  const [guests, setGuests] = useState(0);

  const filtered = useMemo(() => {
    const list = rooms ?? [];
    return list
      .filter((r) => size === "All" || r.size === size)
      .filter((r) => {
        if (!guests) return true;
        if (guests === 16) return r.capacity >= 16;
        return r.capacity >= guests;
      })
      .sort((a, b) => a.capacity - b.capacity || a.title.localeCompare(b.title));
  }, [rooms, size, guests]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: rooms?.length ?? 0 };
    rooms?.forEach((r) => (c[r.size] = (c[r.size] ?? 0) + 1));
    return c;
  }, [rooms]);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="absolute -bottom-32 left-10 size-80 rounded-full bg-brand-300/10 blur-3xl" />
        <div className="container-page relative py-14 sm:py-20">
          <p className="text-sm tracking-[0.3em] text-brand-300">TEN X · COFFEE &amp; CO-WORKING SPACE</p>
          <h1 className="mt-4 max-w-2xl text-3xl font-semibold leading-tight sm:text-5xl sm:leading-tight">
            จองห้องประชุม<br className="hidden sm:block" /> ง่าย จบในไม่กี่คลิก
          </h1>
          <p className="mt-4 max-w-xl text-stone-300">
            เลือกห้องที่ใช่ ดูช่วงเวลาว่างแบบเรียลไทม์ และรู้ราคาทันทีก่อนยืนยันการจอง
          </p>
          <div className="mt-8 grid max-w-2xl grid-cols-3 gap-3 text-sm">
            {[
              { icon: Clock4, t: "08:00 – 22:00", s: "เปิดทุกวัน" },
              { icon: Zap, t: "เห็นคิวว่างทันที", s: "ไม่ต้องโทรถาม" },
              { icon: ShieldCheck, t: "ราคาโปร่งใส", s: "สรุปยอดก่อนจอง" },
            ].map(({ icon: Icon, t, s }) => (
              <div key={t} className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10 sm:p-4">
                <Icon className="size-5 text-brand-300" />
                <div className="mt-2 font-medium">{t}</div>
                <div className="text-xs text-stone-400">{s}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="container-page -mt-6 relative z-10">
        <div className="flex flex-col gap-4 rounded-3xl bg-white p-4 shadow-lift ring-1 ring-stone-200/70 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-medium text-stone-500">
              <Building2 className="size-4" /> ขนาดห้อง
            </div>
            <div className="scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1">
              {ROOM_SIZES.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setSize(s.value)}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition",
                    size === s.value ? "bg-ink text-white" : "bg-stone-100 text-stone-600 hover:bg-stone-200",
                  )}
                >
                  {s.label}
                  {counts[s.value] !== undefined && (
                    <span className={cn("text-xs", size === s.value ? "text-stone-400" : "text-stone-400")}>
                      {counts[s.value]}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-medium text-stone-500">
              <Users className="size-4" /> จำนวนผู้เข้าประชุม
            </div>
            <div className="scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1">
              {GUEST_FILTERS.map((g) => (
                <button
                  key={g.value}
                  onClick={() => setGuests(g.value)}
                  className={cn(
                    "shrink-0 rounded-xl px-3.5 py-2 text-sm font-medium transition",
                    guests === g.value
                      ? "bg-brand-100 text-brand-800 ring-1 ring-brand-300"
                      : "bg-stone-100 text-stone-600 hover:bg-stone-200",
                  )}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Rooms */}
      <section className="container-page mt-10">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-semibold text-ink">เลือกห้องที่ต้องการ</h2>
            {!isLoading && rooms && (
              <p className="text-sm text-stone-500">พบ {filtered.length} ห้อง</p>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <RoomCardSkeleton key={i} />
            ))}
          </div>
        ) : isError ? (
          <EmptyState
            icon={<RefreshCw className="size-6" />}
            title="โหลดข้อมูลห้องไม่สำเร็จ"
            description={getErrorMessage(error)}
            action={
              <Button onClick={() => refetch()} loading={isFetching}>
                ลองใหม่
              </Button>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<SearchX className="size-6" />}
            title="ไม่พบห้องที่ตรงกับเงื่อนไข"
            description="ลองเปลี่ยนขนาดห้องหรือจำนวนผู้เข้าประชุม"
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setSize("All");
                  setGuests(0);
                }}
              >
                ล้างตัวกรอง
              </Button>
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((room, i) => (
              <RoomCard key={room.id} room={room} index={i} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
