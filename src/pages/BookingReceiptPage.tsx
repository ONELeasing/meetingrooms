import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock,
  FileDown,
  FileQuestion,
  MessageCircle,
  Phone,
  Users,
} from "lucide-react";
import { findBooking } from "@/lib/bookingHistory";
import { amenityCharge, priceBreakdown } from "@/lib/pricing";
import { formatBaht2, formatHours, formatThaiDate, hhmm, toNumber } from "@/lib/format";
import { downloadIcs } from "@/lib/ics";
import { Button, buttonClass } from "@/components/ui/Button";
import { Card, EmptyState } from "@/components/ui/misc";
import { PriceSummary } from "@/features/booking/PriceSummary";
import { CONTACT } from "@/config/constants";
import type { SavedBooking } from "@/types";
import qrPayment from "@/assets/QRTENX.png";
import qrLine from "@/assets/LINE_TENX.png";

export function BookingReceiptPage() {
  const { localId = "" } = useParams();
  const location = useLocation();
  const state = location.state as { booking?: SavedBooking; justBooked?: boolean } | null;
  const booking = state?.booking ?? findBooking(localId);
  const [pdfLoading, setPdfLoading] = useState(false);

  if (!booking) {
    return (
      <div className="container-page py-10">
        <EmptyState
          icon={<FileQuestion className="size-6" />}
          title="ไม่พบข้อมูลการจอง"
          description="ข้อมูลการจองถูกเก็บไว้บนอุปกรณ์ที่ใช้จองเท่านั้น หากต้องการตรวจสอบ กรุณาติดต่อเจ้าหน้าที่"
          action={
            <Link to="/" className={buttonClass("primary")}>
              จองห้องประชุม
            </Link>
          }
        />
      </div>
    );
  }

  const p = priceBreakdown({
    room: booking,
    hours: booking.hoursBooked,
    amenities: booking.amenities,
    food: booking.food_and_drinks,
    attendees: booking.number_attendees,
    discountPercent: booking.discount,
  });

  const downloadPdf = async () => {
    setPdfLoading(true);
    try {
      const { openQuotationPdf } = await import("@/lib/pdf/quotation");
      await openQuotationPdf(booking);
    } catch {
      toast.error("สร้างไฟล์ PDF ไม่สำเร็จ");
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div className="container-page max-w-3xl py-6 sm:py-10">
      {state?.justBooked && (
        <div className="mb-6 flex flex-col items-center text-center animate-fade-up">
          <div className="grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="size-9" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold text-ink">ส่งคำขอจองเรียบร้อย</h1>
          <p className="mt-1 max-w-md text-sm text-stone-500">
            เจ้าหน้าที่จะติดต่อกลับเพื่อยืนยันการจอง กรุณาแคปหน้าจอนี้ไว้แสดงกับพนักงานในวันที่เข้าใช้ห้อง
          </p>
        </div>
      )}

      <Card className="overflow-hidden">
        {/* Ticket header */}
        <div className="relative bg-ink p-6 text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs tracking-[0.25em] text-brand-300">TEN X · ใบจองห้องประชุม</div>
              <div className="mt-2 text-2xl font-semibold">{booking.title}</div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-stone-400">เลขอ้างอิง</div>
              <div className="font-mono text-sm tracking-wider">{booking.localId}</div>
            </div>
          </div>
          <div className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-4 text-brand-300" /> {formatThaiDate(booking.date, "ddd D MMM BBBB")}
            </div>
            <div className="flex items-center gap-2 tabular-nums">
              <Clock className="size-4 text-brand-300" /> {hhmm(booking.start_time)} – {hhmm(booking.end_time)} น. (
              {formatHours(booking.hoursBooked)} ชม.)
            </div>
            <div className="flex items-center gap-2">
              <Users className="size-4 text-brand-300" /> {booking.number_attendees} ท่าน
            </div>
          </div>
        </div>

        {/* perforation */}
        <div className="relative h-0 border-t-2 border-dashed border-stone-200">
          <span className="absolute -left-3 -top-3 size-6 rounded-full bg-stone-50" />
          <span className="absolute -right-3 -top-3 size-6 rounded-full bg-stone-50" />
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-2">
          <dl className="space-y-3 text-sm">
            {[
              ["ชื่อผู้จอง", booking.booked_by],
              ["หน่วยงาน", booking.agency || "-"],
              ["เบอร์โทร", booking.phone],
              ["อีเมล", booking.email || "-"],
              ...(booking.purpose ? [["หมายเหตุ", booking.purpose]] : []),
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-stone-500">{k}</dt>
                <dd className="font-medium text-stone-900">{v}</dd>
              </div>
            ))}
          </dl>

          <div>
            <div className="mb-3 text-xs text-stone-500">รายละเอียดค่าใช้จ่าย</div>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between gap-4 text-stone-700">
                <span>
                  ค่าห้อง ({formatHours(booking.hoursBooked)} ชม.)
                  <span className="block text-xs text-stone-400">
                    ฿{formatBaht2(booking.price)} / {booking.hours} ชม.แรก · ชม.ถัดไป ฿{formatBaht2(booking.next_hour_price)}
                  </span>
                </span>
                <span className="tabular-nums">฿{formatBaht2(p.room)}</span>
              </div>
              {booking.amenities.map((a) => (
                <div key={a.id} className="flex justify-between gap-4 text-stone-700">
                  <span>
                    {a.name}
                    {toNumber(a.price) > 0 && toNumber(a.deposit) > 0 && (
                      <span className="block text-xs text-stone-400">รวมมัดจำ ฿{formatBaht2(a.deposit)}</span>
                    )}
                  </span>
                  <span className="tabular-nums">{amenityCharge(a) ? `฿${formatBaht2(amenityCharge(a))}` : "ฟรี"}</span>
                </div>
              ))}
            </div>
            <PriceSummary p={p} totalsOnly className="mt-4 border-t border-stone-100 pt-4" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-stone-100 bg-stone-50/60 p-4">
          <Button variant="secondary" size="sm" onClick={downloadPdf} loading={pdfLoading} icon={<FileDown className="size-4" />}>
            ดาวน์โหลด PDF
          </Button>
          <Button variant="secondary" size="sm" onClick={() => downloadIcs(booking)} icon={<CalendarPlus className="size-4" />}>
            เพิ่มลงปฏิทิน
          </Button>
        </div>
      </Card>

      {/* Payment */}
      <Card className="mt-6 p-6">
        <h2 className="text-lg font-semibold text-ink">ชำระค่ามัดจำ</h2>
        <p className="mt-1 text-sm text-stone-500">
          สแกน QR เพื่อชำระค่ามัดจำ แล้วส่งสลิปทาง {CONTACT.lineLabel} ส่วนที่เหลือชำระหน้าเคาน์เตอร์ในวันที่ใช้ห้อง
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col items-center rounded-2xl bg-stone-50 p-5">
            <div className="mb-3 text-sm font-medium text-stone-700">1. สแกนชำระเงิน</div>
            <img src={qrPayment} alt="QR ชำระเงิน" className="w-48 rounded-xl bg-white p-2 ring-1 ring-stone-200" />
          </div>
          <div className="flex flex-col items-center rounded-2xl bg-stone-50 p-5">
            <div className="mb-3 text-sm font-medium text-stone-700">2. ส่งสลิปทาง LINE</div>
            <img src={qrLine} alt="QR LINE" className="w-48 rounded-xl bg-white p-2 ring-1 ring-stone-200" />
            <a
              href={CONTACT.lineUrl}
              target="_blank"
              rel="noreferrer"
              className={buttonClass("primary", "sm", "mt-4 bg-[#06C755] hover:bg-[#05b34c]")}
            >
              <MessageCircle className="size-4" /> เปิด LINE ส่งสลิป
            </a>
          </div>
        </div>
        <a href={`tel:${CONTACT.phone}`} className="mt-4 flex items-center justify-center gap-1.5 text-sm text-stone-500 hover:text-ink">
          <Phone className="size-4" /> สอบถาม {CONTACT.phoneDisplay}
        </a>
      </Card>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/bookings" className={buttonClass("secondary")}>
          การจองทั้งหมดของฉัน
        </Link>
        <Link to="/" className={buttonClass("ghost")}>
          จองห้องอื่น
        </Link>
      </div>
    </div>
  );
}
