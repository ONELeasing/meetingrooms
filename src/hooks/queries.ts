import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchAmenities, fetchRoom, fetchRoomBookings, fetchRooms } from "@/api/endpoints";
import type { Room } from "@/types";

export const queryKeys = {
  rooms: ["rooms"] as const,
  room: (id: string | number) => ["rooms", String(id)] as const,
  amenities: ["amenities"] as const,
  roomBookings: (id: string | number) => ["room-bookings", String(id)] as const,
};

export function useRooms() {
  return useQuery({ queryKey: queryKeys.rooms, queryFn: fetchRooms });
}

/** Seeds from the cached room list (if loaded) so the room page opens instantly. */
export function useRoom(id: string | undefined) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: queryKeys.room(id ?? ""),
    queryFn: () => fetchRoom(id!),
    enabled: !!id,
    initialData: () => qc.getQueryData<Room[]>(queryKeys.rooms)?.find((r) => String(r.id) === id),
  });
}

/** Only active amenities are offered (inactive ones are not available to book). */
export function useAmenities() {
  return useQuery({
    queryKey: queryKeys.amenities,
    queryFn: fetchAmenities,
    select: (list) => list.filter((a) => a.active !== 0),
    staleTime: 30 * 60_000,
  });
}

export function useRoomBookings(roomId: string | number | undefined) {
  return useQuery({
    queryKey: queryKeys.roomBookings(roomId ?? ""),
    queryFn: () => fetchRoomBookings(roomId!),
    enabled: roomId !== undefined && roomId !== "",
    staleTime: 30_000,
  });
}
