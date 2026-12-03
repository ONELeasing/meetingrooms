import { api } from "./client";
import type { Amenity, BookedSlot, BookingPayload, FoodAndDrink, Promotion, Room } from "@/types";

export async function fetchRooms(): Promise<Room[]> {
  const { data } = await api.get<Room[]>("/meetingrooms");
  return data;
}

export async function fetchRoom(id: number | string): Promise<Room> {
  const { data } = await api.get<Room>(`/meetingrooms/${id}`);
  return data;
}

export async function fetchAmenities(): Promise<Amenity[]> {
  const { data } = await api.get<Amenity[]>("/amenities");
  return data;
}

export async function fetchFoodAndDrinks(): Promise<FoodAndDrink[]> {
  const { data } = await api.get<FoodAndDrink[]>("/food-drinks/booking");
  return data;
}

export async function fetchRoomBookings(roomId: number | string): Promise<BookedSlot[]> {
  const { data } = await api.get<BookedSlot[]>(`/booking-rooms/rooms/${roomId}`);
  return data;
}

export async function fetchPromotion(code: string): Promise<Promotion | null> {
  const { data } = await api.get<Promotion | null>("/promotions", { params: { code } });
  return data && typeof data === "object" && "id" in data ? data : null;
}

export type CreateBookingResult = { ok: true } | { ok: false; message: string };

/** Legacy backend contract: 201 = created, 200 = slot already taken (with a message). */
export async function createBooking(payload: BookingPayload): Promise<CreateBookingResult> {
  const res = await api.post("/booking-rooms", payload);
  if (res.status === 201) return { ok: true };
  return {
    ok: false,
    message:
      (res.data as { message?: string } | undefined)?.message ||
      "ขออภัย วันและเวลาดังกล่าวถูกจองแล้ว กรุณาเลือกเวลาอื่น",
  };
}
