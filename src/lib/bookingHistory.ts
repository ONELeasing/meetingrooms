import type { SavedBooking } from "@/types";

const KEY = "tenx.bookings.v1";
const MAX = 30;

/** Bookings made from this device (the backend has no per-user lookup). */
export function loadBookings(): SavedBooking[] {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as SavedBooking[]) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveBooking(b: SavedBooking): void {
  try {
    const list = [b, ...loadBookings().filter((x) => x.localId !== b.localId)].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage unavailable — the receipt still works via router state */
  }
}

export function findBooking(localId: string): SavedBooking | undefined {
  return loadBookings().find((b) => b.localId === localId);
}

export function removeBooking(localId: string): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(loadBookings().filter((b) => b.localId !== localId)));
  } catch {
    /* ignore */
  }
}

export const newLocalId = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`.toUpperCase();
