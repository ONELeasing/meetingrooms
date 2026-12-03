import dayjs from "dayjs";
import { toNumber } from "./format";
import type { Amenity, FoodAndDrink, Promotion, Room } from "@/types";

type RoomPricing = Pick<Room, "price" | "hours" | "next_hour_price">;

/**
 * Room rental (legacy rule): base price covers `hours` hours,
 * each extra hour costs `next_hour_price`.
 */
export function roomRentalCost(room: RoomPricing | undefined, bookingHours: number): number {
  if (!room || !bookingHours || bookingHours <= 0) return 0;
  const base = toNumber(room.price);
  const baseHours = Math.max(toNumber(room.hours) || 1, 1);
  const nextHour = toNumber(room.next_hour_price) || base;
  if (bookingHours <= baseHours) return base;
  return +(base + (bookingHours - baseHours) * nextHour).toFixed(2);
}

/** Paid amenities are charged price + refundable deposit; free ones cost nothing. */
export const amenityCharge = (a: Pick<Amenity, "price" | "deposit">) =>
  toNumber(a.price) > 0 ? toNumber(a.price) + toNumber(a.deposit) : 0;

export interface PriceBreakdown {
  hours: number;
  room: number;
  amenities: number;
  deposit: number;
  food: number;
  subtotal: number;
  discountPercent: number;
  discount: number;
  total: number;
}

export function priceBreakdown(args: {
  room: RoomPricing | undefined;
  hours: number;
  amenities: Amenity[];
  food?: FoodAndDrink[];
  attendees?: number;
  discountPercent?: number;
}): PriceBreakdown {
  const room = roomRentalCost(args.room, args.hours);
  const amenities = args.amenities.reduce((s, a) => s + amenityCharge(a), 0);
  const deposit = args.amenities.reduce(
    (s, a) => s + (toNumber(a.price) > 0 ? toNumber(a.deposit) : 0),
    0,
  );
  const food = (args.food ?? []).reduce((s, f) => s + toNumber(f.price) * (args.attendees || 0), 0);
  const subtotal = room + amenities + food;
  const discountPercent = args.discountPercent || 0;
  const discount = +(subtotal * (discountPercent / 100)).toFixed(2);
  return {
    hours: args.hours,
    room,
    amenities,
    deposit,
    food,
    subtotal,
    discountPercent,
    discount,
    total: +(subtotal - discount).toFixed(2),
  };
}

export type PromotionStatus = "valid" | "expired" | "not-found";

/** Legacy rule: expired when past end_date, or when all rights are used. */
export function promotionStatus(p: Promotion | null): PromotionStatus {
  if (!p) return "not-found";
  const today = dayjs().format("YYYY-MM-DD");
  const end = dayjs(p.end_date).format("YYYY-MM-DD");
  if (today > end || toNumber(p.booking_count) >= toNumber(p.number_of_rights)) return "expired";
  return "valid";
}
