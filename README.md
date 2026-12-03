# TEN X Coffee & Co-Working Space — Meeting Room Booking (tenx_meetingroom)

New frontend for the TEN X meeting-room booking site, rebuilt from `booking_room`
(CRA + Ant Design + Redux) with **React 19 + TypeScript + Tailwind CSS v4 + Vite**.
It uses the **existing backend API unchanged**.

## Getting started

```bash
npm install
cp .env.example .env   # adjust if needed
npm run dev            # http://localhost:5173
npm run build          # type-check + production build -> dist/
```

| Env var | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Backend base URL (default: the current Cloud Run `/tenx` API) |
| `VITE_BASE_PATH` | Deploy sub-path, e.g. `/meetingrooms/` for GitHub Pages (default `/`) |

## Booking flow (UX)

1. **Rooms** `/` — filter by room size and number of attendees, see the starting price.
2. **Room** `/rooms/:id` — details and amenities, plus a slot picker:
   month calendar (with how busy each day is) → start time (booked or past times are disabled) → duration
   (shows the end time and room price; options that clash with other bookings are disabled). The selection is kept in the URL.
3. **Checkout** `/rooms/:id/book?date&start&hours` — contact details, paid add-ons, promo code, live price summary.
   Availability is checked again just before submitting.
4. **Receipt** `/bookings/:ref` — booking slip, payment QR, LINE, PDF download (lazy-loaded Thai font), add to calendar (.ics).
5. **My bookings** `/bookings` — bookings made on this device (stored in `localStorage`).

Old URLs `/meetingrooms` and `/meetingrooms/:id` redirect to the new routes.

## Structure

```
src/
  api/            axios client + typed endpoint functions (legacy backend contract)
  config/         business hours, contact info, labels
  types/          API & domain types
  hooks/          TanStack Query hooks (rooms, amenities, room bookings)
  lib/            pure logic: schedule (slots/lunch/conflicts), pricing, formatting,
                  local booking history, .ics, pdf/quotation (pdfmake + TH Sarabun)
  components/ui   Button, Field, Dialog, Badge/Card/Skeleton/EmptyState
  components/layout  header, footer, mobile bottom nav
  features/rooms  room card
  features/booking  calendar, timeline, time/duration pickers, amenities, promo, price summary
  pages/          Home, Room, Checkout, BookingReceipt, MyBookings, NotFound
```

## Business rules kept from the legacy app

- Open 08:00–22:00; start times 08:00–20:30 every 30 minutes; minimum = `room.hours`.
- Max duration from a start time = hours until 22:00, minus the lunch hour if the start is before 12:00.
- An 8-hour booking is a "full day": if it crosses 12:00–13:00, one hour is added to the end time (capped at 22:00).
- Room price = `price` for the first `hours`, then `next_hour_price` for each extra hour.
- Paid amenities are charged at price + deposit (the deposit is refunded); free amenities cost nothing.
- A promo code is invalid after `end_date` or when `booking_count >= number_of_rights`; the discount % applies to the subtotal.
- `POST /booking-rooms`: 201 = booked, 200 = slot taken (the message is shown to the user).

## Differences from the legacy app (intentional)

- Inactive amenities (`active: 0`) are hidden.
- Expired or unknown promo codes are no longer applied to the price or sent with the booking.
- The public booking calendar shows only booked times, not the names of the people who booked.
- `cover` (a large base64 image) is no longer sent in the booking POST body; all other room fields are still sent.
- Food & drinks selection stays disabled, as in the legacy UI (`food_and_drinks: []`).
- The PDF subtotal now includes amenity deposits, so it matches the on-screen total (in the old PDF the two could differ).
