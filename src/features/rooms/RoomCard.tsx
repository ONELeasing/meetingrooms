import { Link } from "react-router-dom";
import { ArrowUpRight, Clock, ImageOff, Sparkles, Users } from "lucide-react";
import { Badge } from "@/components/ui/misc";
import { SIZE_LABEL } from "@/config/constants";
import { cleanText, formatBaht } from "@/lib/format";
import type { Room } from "@/types";

export function RoomCover({ room, className }: { room: Room; className?: string }) {
  return room.cover ? (
    <img src={room.cover} alt={room.title} loading="lazy" decoding="async" className={className} />
  ) : (
    <div className={`grid place-items-center bg-brand-100 text-brand-500 ${className ?? ""}`}>
      <ImageOff className="size-8" />
    </div>
  );
}

export function RoomCard({ room, index = 0 }: { room: Room; index?: number }) {
  return (
    <Link
      to={`/rooms/${room.id}`}
      className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-stone-200/70 transition duration-300 hover:-translate-y-1 hover:shadow-lift animate-fade-up"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
        <RoomCover room={room} className="size-full object-cover transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-x-3 top-3 flex justify-between">
          <Badge tone="dark">{SIZE_LABEL[room.size] ?? room.size}</Badge>
          {room.floor ? <Badge tone="dark">ชั้น {room.floor}</Badge> : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold text-ink">{room.title}</h3>
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-stone-100 text-stone-500 transition group-hover:bg-ink group-hover:text-white">
            <ArrowUpRight className="size-4" />
          </span>
        </div>

        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-stone-500">
          <span className="flex items-center gap-1.5">
            <Users className="size-4" /> {room.capacity} ที่นั่ง
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="size-4" /> ขั้นต่ำ {room.hours} ชม.
          </span>
        </div>

        {cleanText(room.service) && (
          <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
            <Sparkles className="mt-0.5 size-3.5 shrink-0" /> {room.service}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between pt-5">
          <div>
            <div className="text-xs text-stone-500">เริ่มต้น</div>
            <div className="text-xl font-semibold text-ink">
              ฿{formatBaht(room.price)}
              <span className="text-sm font-normal text-stone-500"> / {room.hours} ชม.</span>
            </div>
          </div>
          <div className="text-right text-xs text-stone-500">
            ชม. ถัดไป
            <div className="font-medium text-stone-700">฿{formatBaht(room.next_hour_price)}</div>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function RoomCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl bg-white ring-1 ring-stone-200/70">
      <div className="aspect-[4/3] animate-pulse bg-stone-200/70" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-1/2 animate-pulse rounded bg-stone-200/70" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-stone-200/70" />
        <div className="h-7 w-1/3 animate-pulse rounded bg-stone-200/70" />
      </div>
    </div>
  );
}
