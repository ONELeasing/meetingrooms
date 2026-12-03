export type RoomSize = "Small" | "Medium" | "Large" | (string & {});

export interface Room {
  id: number;
  title: string;
  cover: string | null;
  capacity: number;
  size: RoomSize;
  description: string | null;
  service: string | null;
  /** Base price (decimal string from the API, e.g. "500.00") covering `hours` hours */
  price: string;
  /** Hours included in the base price (also the minimum booking length) */
  hours: number;
  /** Price per extra hour after the base hours */
  next_hour_price: string;
  floor?: number | null;
}

export interface Amenity {
  id: number;
  name: string;
  category: string;
  img: string | null;
  description: string | null;
  price: string;
  deposit: string;
  active?: number;
}

export interface FoodAndDrink {
  id: number;
  name: string;
  category: string;
  description: string | null;
  price: string;
}

/** A booking already stored in the backend (GET /booking-rooms/rooms/:id) */
export interface BookedSlot {
  id: number;
  room_id: number;
  booked_by: string;
  agency: string | null;
  phone: string;
  email: string | null;
  number_attendees: number;
  date: string; // ISO, e.g. 2026-09-24T00:00:00.000Z
  start_time: string; // HH:mm:ss
  end_time: string; // HH:mm:ss
  purpose: string | null;
  promotion_id: number | null;
  title: string;
  price: string;
}

export interface Promotion {
  id: number;
  code?: string;
  description: string | null;
  discount: number | string;
  end_date: string;
  booking_count: number;
  number_of_rights: number;
}

export interface ContactForm {
  booked_by: string;
  agency: string;
  phone: string;
  email: string;
  number_attendees: string;
  purpose: string;
}

/**
 * Payload for POST /booking-rooms — same shape the legacy frontend sent
 * (room fields spread in, plus form values, amenity/food objects and promo info).
 */
export interface BookingPayload extends Omit<Room, "cover"> {
  room_id: number;
  booked_by: string;
  agency: string;
  phone: string;
  email?: string;
  number_attendees: number;
  purpose?: string;
  date: string; // YYYY-MM-DD
  start_time: string; // HH:mm:ss
  end_time: string; // HH:mm:ss
  amenities: Amenity[];
  food_and_drinks: FoodAndDrink[];
  promotion_id: number | null;
  discount: number;
}

/** Saved on this device after a successful booking (receipt + "my bookings") */
export interface SavedBooking extends BookingPayload {
  localId: string;
  createdAt: string;
  hoursBooked: number;
}
