import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { HomePage } from "@/pages/HomePage";
import { RoomPage } from "@/pages/RoomPage";
import { CheckoutPage } from "@/pages/CheckoutPage";
import { BookingReceiptPage } from "@/pages/BookingReceiptPage";
import { MyBookingsPage } from "@/pages/MyBookingsPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="rooms/:id" element={<RoomPage />} />
          <Route path="rooms/:id/book" element={<CheckoutPage />} />
          <Route path="bookings" element={<MyBookingsPage />} />
          <Route path="bookings/:localId" element={<BookingReceiptPage />} />
          {/* legacy URLs */}
          <Route path="meetingrooms" element={<Navigate to="/" replace />} />
          <Route path="meetingrooms/:id" element={<LegacyRoomRedirect />} />
          {/* old site lived at /meetingrooms/:id → with the new basename that is "/:id" */}
          <Route path=":id" element={<LegacyRoomRedirect />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

function LegacyRoomRedirect() {
  const { id = "" } = useParams();
  return /^\d+$/.test(id) ? <Navigate to={`/rooms/${id}`} replace /> : <NotFoundPage />;
}
