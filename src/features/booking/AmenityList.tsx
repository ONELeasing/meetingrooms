import { Check, Package } from "lucide-react";
import { AMENITY_CATEGORY_LABEL, AMENITY_CATEGORY_ORDER } from "@/config/constants";
import { cn } from "@/lib/cn";
import { formatBaht, toNumber } from "@/lib/format";
import type { Amenity } from "@/types";

export function groupAmenities(list: Amenity[]) {
  const groups = new Map<string, Amenity[]>();
  list.forEach((a) => groups.set(a.category, [...(groups.get(a.category) ?? []), a]));
  const order = [...AMENITY_CATEGORY_ORDER, ...[...groups.keys()].filter((k) => !AMENITY_CATEGORY_ORDER.includes(k))];
  return order.filter((c) => groups.has(c)).map((c) => ({ category: c, items: groups.get(c)! }));
}

function PriceTag({ a }: { a: Amenity }) {
  const price = toNumber(a.price);
  const deposit = toNumber(a.deposit);
  if (price <= 0) return <span className="text-xs font-medium text-emerald-600">ฟรี</span>;
  return (
    <span className="text-xs">
      <span className="font-medium text-stone-800">+฿{formatBaht(price)}</span>
      {deposit > 0 && <span className="text-stone-500"> · มัดจำ ฿{formatBaht(deposit)}</span>}
    </span>
  );
}

function Thumb({ a }: { a: Amenity }) {
  return a.img ? (
    <img src={a.img} alt="" loading="lazy" className="size-14 shrink-0 rounded-xl bg-white object-contain p-1 ring-1 ring-stone-100" />
  ) : (
    <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-stone-100 text-stone-400">
      <Package className="size-6" />
    </div>
  );
}

/** Read-only amenity showcase (room page) */
export function AmenityShowcase({ amenities }: { amenities: Amenity[] }) {
  return (
    <div className="space-y-6">
      {groupAmenities(amenities).map(({ category, items }) => (
        <div key={category}>
          <div className="mb-2 text-xs font-medium uppercase tracking-wide text-stone-500">
            {AMENITY_CATEGORY_LABEL[category] ?? category}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {items.map((a) => (
              <div key={a.id} className="flex gap-3 rounded-2xl bg-stone-50 p-3">
                <Thumb a={a} />
                <div className="min-w-0">
                  <div className="font-medium text-stone-900">{a.name}</div>
                  {a.description && <p className="line-clamp-2 text-xs text-stone-500">{a.description}</p>}
                  <div className="mt-1">
                    <PriceTag a={a} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Selectable amenity add-ons (checkout) */
export function AmenityPicker({
  amenities,
  selected,
  onToggle,
}: {
  amenities: Amenity[];
  selected: number[];
  onToggle: (id: number) => void;
}) {
  return (
    <div className="space-y-5">
      {groupAmenities(amenities).map(({ category, items }) => (
        <div key={category}>
          <div className="mb-2 text-xs font-medium text-stone-500">{AMENITY_CATEGORY_LABEL[category] ?? category}</div>
          <div className="grid gap-2 sm:grid-cols-2">
            {items.map((a) => {
              const on = selected.includes(a.id);
              return (
                <button
                  type="button"
                  key={a.id}
                  onClick={() => onToggle(a.id)}
                  aria-pressed={on}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl p-3 text-left ring-1 transition",
                    on ? "bg-brand-50 ring-2 ring-ink" : "bg-white ring-stone-200 hover:ring-stone-400",
                  )}
                >
                  <Thumb a={a} />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-stone-900">{a.name}</div>
                    {a.description && <p className="line-clamp-1 text-xs text-stone-500">{a.description}</p>}
                    <PriceTag a={a} />
                  </div>
                  <span
                    className={cn(
                      "grid size-6 shrink-0 place-items-center rounded-full ring-1 transition",
                      on ? "bg-ink text-white ring-ink" : "ring-stone-300",
                    )}
                  >
                    {on && <Check className="size-4" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
