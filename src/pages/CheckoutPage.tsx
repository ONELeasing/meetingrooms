import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowLeft,
  Building,
  CalendarDays,
  Clock,
  Mail,
  Pencil,
  Phone,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { queryKeys, useAmenities, useRoom, useRoomBookings } from "@/hooks/queries";
import { useSlotSelection } from "@/features/booking/useSlotSelection";
import { AmenityPicker } from "@/features/booking/AmenityList";
import { PromoCodeInput } from "@/features/booking/PromoCodeInput";
import { PriceSummary } from "@/features/booking/PriceSummary";
import { RoomCover } from "@/features/rooms/RoomCard";
import { Button, buttonClass } from "@/components/ui/Button";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { Card, EmptyState, SectionTitle, Skeleton } from "@/components/ui/misc";
import { createBooking, fetchRoomBookings } from "@/api/endpoints";
import { getErrorMessage } from "@/api/client";
import { priceBreakdown } from "@/lib/pricing";
import { bookingsOn, computeEnd, hasConflict } from "@/lib/schedule";
import { formatThaiDate, toNumber as toNumberSafe } from "@/lib/format";
import { newLocalId, saveBooking } from "@/lib/bookingHistory";
import type { BookingPayload, ContactForm, Promotion, SavedBooking } from "@/types";

const EMPTY: ContactForm = { booked_by: "", agency: "", phone: "", email: "", number_attendees: "", purpose: "" };

type Errors = Partial<Record<keyof ContactForm, string>>;

function validate(f: ContactForm): Errors {
  const e: Errors = {};
  if (!f.booked_by.trim()) e.booked_by = "กรุณากรอกชื่อผู้จอง";
  const digits = f.phone.replace(/\D/g, "");
  if (!digits) e.phone = "กรุณากรอกเบอร์โทรศัพท์";
  else if (digits.length < 9 || digits.length > 10) e.phone = "เบอร์โทรศัพท์ไม่ถูกต้อง";
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "รูปแบบอีเมลไม่ถูกต้อง";
  const n = toNumberSafe(f.number_attendees);
  if (!n || n < 1) e.number_attendees = "กรุณาระบุจำนวนผู้เข้าร่วม";
  return e;
}

export function CheckoutPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: room, isLoading } = useRoom(id);
  const { data: bookings } = useRoomBookings(id);
  const { data: amenities = [] } = useAmenities();
  const sel = useSlotSelection(room, bookings);

  const [form, setForm] = useState<ContactForm>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [amenityIds, setAmenityIds] = useState<number[]>([]);
  const [promo, setPromo] = useState<Promotion | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const selectedAmenities = useMemo(() => amenities.filter((a) => amenityIds.includes(a.id)), [amenities, amenityIds]);
  const attendees = toNumberSafe(form.number_attendees);
  const price = priceBreakdown({
    room,
    hours: sel.hours ?? 0,
    amenities: selectedAmenities,
    discountPercent: promo ? Number(promo.discount) || 0 : 0,
  });

  const set = (k: keyof ContactForm) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  if (isLoading) {
    return (
      <div className="container-page grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <Skeleton className="h-[600px] rounded-3xl" />
        <Skeleton className="h-80 rounded-3xl" />
      </div>
    );
  }

  if (!room || !sel.isComplete || !sel.start || !sel.end || !sel.hours) {
    return (
      <div className="container-page py-10">
        <EmptyState
          icon={<CalendarDays className="size-6" />}
          title={!room ? "ไม่พบห้องประชุมนี้" : sel.conflict ? "ช่วงเวลานี้ไม่ว่างแล้ว" : "ยังไม่ได้เลือกวันและเวลา"}
          description="กรุณาเลือกวันและช่วงเวลาที่ต้องการจองอีกครั้ง"
          action={
            <Link to={room ? `/rooms/${room.id}?date=${sel.date}` : "/"} className={buttonClass("primary")}>
              เลือกวันและเวลา
            </Link>
          }
        />
      </div>
    );
  }

  const start = sel.start;
  const hours = sel.hours;
  const end = sel.end;
  const editLink = `/rooms/${room.id}?date=${sel.date}&start=${start}&hours=${hours}`;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error("กรุณากรอกข้อมูลให้ครบถ้วน");
      document.querySelector("[aria-invalid=true]")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setSubmitting(true);
    try {
      // Re-check availability right before submitting (someone may have just booked)
      const latest = await qc.fetchQuery({
        queryKey: queryKeys.roomBookings(room.id),
        queryFn: () => fetchRoomBookings(room.id),
        staleTime: 0,
      });
      if (hasConflict(bookingsOn(latest, sel.date), start, computeEnd(start, hours))) {
        setSubmitError("ขออภัย ช่วงเวลานี้เพิ่งถูกจองไป กรุณาเลือกเวลาอื่น");
        return;
      }

      const { cover: _cover, ...roomData } = room;
      void _cover;
      const payload: BookingPayload = {
        ...roomData,
        room_id: room.id,
        booked_by: form.booked_by.trim(),
        agency: form.agency.trim() || "-",
        phone: form.phone.replace(/[^\d+]/g, ""),
        email: form.email.trim() || undefined,
        number_attendees: attendees,
        purpose: form.purpose.trim() || undefined,
        date: sel.date,
        start_time: `${start}:00`,
        end_time: `${end}:00`,
        amenities: selectedAmenities,
        food_and_drinks: [],
        promotion_id: promo?.id ?? null,
        discount: promo ? Number(promo.discount) || 0 : 0,
      };

      const res = await createBooking(payload);
      if (!res.ok) {
        setSubmitError(res.message);
        qc.invalidateQueries({ queryKey: queryKeys.roomBookings(room.id) });
        return;
      }

      const saved: SavedBooking = {
        ...payload,
        localId: newLocalId(),
        createdAt: new Date().toISOString(),
        hoursBooked: hours,
      };
      saveBooking(saved);
      qc.invalidateQueries({ queryKey: queryKeys.roomBookings(room.id) });
      toast.success("จองห้องสำเร็จ! เจ้าหน้าที่จะติดต่อกลับเพื่อยืนยัน");
      navigate(`/bookings/${saved.localId}`, { replace: true, state: { booking: saved, justBooked: true } });
    } catch (err) {
      setSubmitError(getErrorMessage(err, "ไม่สามารถทำรายการจองได้ กรุณาลองใหม่อีกครั้ง"));
    } finally {
      setSubmitting(false);
    }
  };

  const overCapacity = attendees > room.capacity;

  return (
    <form onSubmit={onSubmit} noValidate className="container-page py-6 sm:py-8">
      <Link to={editLink} className="mb-4 inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-ink">
        <ArrowLeft className="size-4" /> กลับไปเลือกเวลา
      </Link>
      <h1 className="text-2xl font-semibold text-ink sm:text-3xl">ยืนยันการจอง</h1>
      <p className="mt-1 text-sm text-stone-500">กรอกข้อมูลผู้จอง เลือกบริการเสริม แล้วกดยืนยัน</p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <SectionTitle step={1} title="ข้อมูลผู้จอง" subtitle="ใช้สำหรับติดต่อยืนยันการจอง" />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="ชื่อผู้จอง"
                required
                leading={<User className="size-4" />}
                value={form.booked_by}
                onChange={set("booked_by")}
                error={errors.booked_by}
                autoComplete="name"
                placeholder="ชื่อ-นามสกุล"
              />
              <TextField
                label="หน่วยงาน / บริษัท"
                leading={<Building className="size-4" />}
                value={form.agency}
                onChange={set("agency")}
                autoComplete="organization"
                placeholder="ไม่บังคับ"
              />
              <TextField
                label="เบอร์โทรศัพท์"
                required
                type="tel"
                inputMode="tel"
                leading={<Phone className="size-4" />}
                value={form.phone}
                onChange={set("phone")}
                error={errors.phone}
                autoComplete="tel"
                placeholder="08x-xxx-xxxx"
              />
              <TextField
                label="อีเมล"
                type="email"
                leading={<Mail className="size-4" />}
                value={form.email}
                onChange={set("email")}
                error={errors.email}
                autoComplete="email"
                placeholder="ไม่บังคับ"
              />
              <TextField
                label="จำนวนผู้เข้าร่วม"
                required
                type="number"
                inputMode="numeric"
                min={1}
                leading={<Users className="size-4" />}
                value={form.number_attendees}
                onChange={set("number_attendees")}
                error={errors.number_attendees}
                hint={
                  overCapacity ? (
                    <span className="flex items-center gap-1 text-amber-700">
                      <AlertTriangle className="size-3.5" /> เกินความจุห้อง ({room.capacity} ที่นั่ง)
                    </span>
                  ) : (
                    `ห้องนี้รองรับ ${room.capacity} ที่นั่ง`
                  )
                }
                placeholder="จำนวนคน"
              />
              <div className="sm:col-span-2">
                <TextAreaField
                  label="วัตถุประสงค์ / หมายเหตุเพิ่มเติม"
                  value={form.purpose}
                  onChange={set("purpose")}
                  rows={2}
                  placeholder="เช่น ประชุมทีม, สัมภาษณ์งาน, ต้องการจัดโต๊ะแบบ…"
                />
              </div>
            </div>
          </Card>

          {amenities.length > 0 && (
            <Card className="p-5 sm:p-6">
              <SectionTitle
                step={2}
                title="บริการเสริม"
                subtitle="เลือกได้หลายรายการ · ค่ามัดจำได้คืนหลังคืนห้องประชุม"
              />
              <AmenityPicker
                amenities={amenities}
                selected={amenityIds}
                onToggle={(aid) =>
                  setAmenityIds((ids) => (ids.includes(aid) ? ids.filter((x) => x !== aid) : [...ids, aid]))
                }
              />
            </Card>
          )}

          <Card className="p-5 sm:p-6">
            <SectionTitle step={amenities.length > 0 ? 3 : 2} title="โค้ดส่วนลด" />
            <PromoCodeInput applied={promo} onApply={setPromo} />
          </Card>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <Card className="overflow-hidden">
            <div className="flex gap-4 border-b border-stone-100 p-5">
              <RoomCover room={room} className="size-20 shrink-0 rounded-2xl object-cover" />
              <div className="min-w-0">
                <div className="text-xs text-stone-500">ห้องประชุม</div>
                <div className="truncate text-lg font-semibold text-ink">{room.title}</div>
                <div className="text-sm text-stone-500">{room.capacity} ที่นั่ง</div>
              </div>
            </div>
            <div className="space-y-2 border-b border-stone-100 p-5 text-sm">
              <div className="flex items-center gap-2 text-stone-700">
                <CalendarDays className="size-4 text-stone-400" /> {formatThaiDate(sel.date, "dddd D MMMM BBBB")}
              </div>
              <div className="flex items-center gap-2 text-stone-700 tabular-nums">
                <Clock className="size-4 text-stone-400" /> {start} – {end} น. ({hours} ชั่วโมง)
              </div>
              <Link to={editLink} className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline">
                <Pencil className="size-3" /> เปลี่ยนวัน/เวลา
              </Link>
            </div>
            <div className="p-5">
              <PriceSummary p={price} />

              {submitError && (
                <div className="mt-4 flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200/70">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  <div>
                    {submitError}
                    <Link to={editLink} className="mt-1 block font-medium underline">
                      เลือกเวลาใหม่
                    </Link>
                  </div>
                </div>
              )}

              <Button type="submit" size="lg" className="mt-5 w-full" loading={submitting}>
                ยืนยันการจอง
              </Button>
              <p className="mt-3 flex items-start gap-1.5 text-xs text-stone-500">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
                เจ้าหน้าที่จะติดต่อกลับเพื่อยืนยันการจอง ชำระค่ามัดจำผ่าน QR และส่งสลิปทาง LINE
              </p>
            </div>
          </Card>
        </aside>
      </div>
    </form>
  );
}
