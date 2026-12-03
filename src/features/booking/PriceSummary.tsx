import { formatBaht2, formatHours } from "@/lib/format";
import type { PriceBreakdown } from "@/lib/pricing";
import { cn } from "@/lib/cn";

export function PriceSummary({
  p,
  className,
  totalsOnly,
}: {
  p: PriceBreakdown;
  className?: string;
  /** Show only subtotal / discount / total (line items rendered elsewhere) */
  totalsOnly?: boolean;
}) {
  const Row = ({ label, value, muted }: { label: string; value: string; muted?: boolean }) => (
    <div className={cn("flex justify-between gap-4 text-sm", muted ? "text-stone-500" : "text-stone-700")}>
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
  return (
    <div className={cn("space-y-2", className)}>
      {totalsOnly ? (
        p.discount > 0 && <Row label="รวมก่อนส่วนลด" value={`฿${formatBaht2(p.subtotal)}`} />
      ) : (
        <>
          <Row label={`ค่าห้องประชุม (${formatHours(p.hours)} ชม.)`} value={`฿${formatBaht2(p.room)}`} />
          {p.amenities > 0 && <Row label="สิ่งอำนวยความสะดวก" value={`฿${formatBaht2(p.amenities)}`} />}
          {p.food > 0 && <Row label="อาหาร / เครื่องดื่ม" value={`฿${formatBaht2(p.food)}`} />}
        </>
      )}
      {p.deposit > 0 && <Row muted label="รวมค่ามัดจำ (ได้คืนหลังคืนห้อง)" value={`฿${formatBaht2(p.deposit)}`} />}
      {p.discount > 0 && (
        <div className="flex justify-between text-sm text-emerald-700">
          <span>ส่วนลด {p.discountPercent}%</span>
          <span className="tabular-nums">-฿{formatBaht2(p.discount)}</span>
        </div>
      )}
      <div className="flex items-end justify-between border-t border-dashed border-stone-200 pt-3">
        <span className="font-medium text-stone-900">ยอดรวมทั้งสิ้น</span>
        <span className="text-2xl font-semibold text-ink tabular-nums">฿{formatBaht2(p.total)}</span>
      </div>
    </div>
  );
}
