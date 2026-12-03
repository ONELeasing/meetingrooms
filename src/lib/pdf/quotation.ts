import type { TDocumentDefinitions } from "pdfmake/interfaces";
import { formatBaht2, formatHours, formatThaiDate, hhmm, toNumber } from "@/lib/format";
import { amenityCharge, priceBreakdown } from "@/lib/pricing";
import { CONTACT } from "@/config/constants";
import type { SavedBooking } from "@/types";

export function buildDocument(b: SavedBooking): TDocumentDefinitions {
  const p = priceBreakdown({
    room: b,
    hours: b.hoursBooked,
    amenities: b.amenities,
    food: b.food_and_drinks,
    attendees: b.number_attendees,
    discountPercent: b.discount,
  });
  const right = (text: string, extra: object = {}) => ({ text, alignment: "right" as const, ...extra });

  return {
    pageSize: "A4",
    pageMargins: [40, 40, 40, 40],
    defaultStyle: { font: "THSarabunNew", fontSize: 15 },
    content: [
      { text: "ใบจองห้องประชุม TEN X", fontSize: 24, bold: true, alignment: "center" },
      { text: `เลขที่อ้างอิง ${b.localId}`, alignment: "center", color: "#64748b", margin: [0, 0, 0, 16] },
      {
        columns: [
          [
            { text: `ชื่อผู้จอง: ${b.booked_by}` },
            { text: `หน่วยงาน: ${b.agency || "-"}` },
            { text: `เบอร์โทร: ${b.phone}` },
            { text: `จำนวนผู้เข้าร่วม: ${b.number_attendees} ท่าน` },
          ],
          [
            { text: `ห้องประชุม: ${b.title}` },
            { text: `วันที่: ${formatThaiDate(b.date, "D MMMM BBBB")}` },
            {
              text: `เวลา: ${hhmm(b.start_time)} - ${hhmm(b.end_time)} น. (${formatHours(b.hoursBooked)} ชั่วโมง)`,
            },
          ],
        ],
        columnGap: 16,
        margin: [0, 0, 0, 12],
      },
      {
        table: {
          headerRows: 1,
          widths: ["*", "auto", 90],
          body: [
            [
              { text: "รายการ", bold: true },
              { text: "จำนวน", bold: true },
              right("ราคา (บาท)", { bold: true }),
            ],
            [
              `ค่าห้องประชุม (${formatBaht2(b.price)} บาท / ${b.hours} ชม. แรก, ชม. ถัดไป ${formatBaht2(
                b.next_hour_price,
              )} บาท)`,
              `${formatHours(b.hoursBooked)} ชม.`,
              right(formatBaht2(p.room)),
            ],
            ...b.amenities.map((a) => [
              `${a.name}${toNumber(a.deposit) > 0 && toNumber(a.price) > 0 ? " (รวมค่ามัดจำ " + formatBaht2(a.deposit) + ")" : ""}`,
              "-",
              right(formatBaht2(amenityCharge(a))),
            ]),
            ...b.food_and_drinks.map((f) => [
              `${f.name} (${formatBaht2(f.price)} / ชุด)`,
              `${b.number_attendees} ชุด`,
              right(formatBaht2(toNumber(f.price) * b.number_attendees)),
            ]),
            [{ text: "รวมก่อนหักส่วนลด", colSpan: 2, alignment: "right", bold: true }, {}, right(formatBaht2(p.subtotal), { bold: true })],
            [{ text: `ส่วนลด (${p.discountPercent}%)`, colSpan: 2, alignment: "right" }, {}, right(`- ${formatBaht2(p.discount)}`, { color: "#dc2626" })],
            [{ text: "ยอดรวมสุทธิ", colSpan: 2, alignment: "right", bold: true, fontSize: 17 }, {}, right(formatBaht2(p.total), { bold: true, fontSize: 17 })],
          ],
        },
        layout: "lightHorizontalLines",
      },
      p.deposit > 0
        ? { text: `* ค่ามัดจำอุปกรณ์ ${formatBaht2(p.deposit)} บาท ได้รับคืนหลังคืนห้องประชุม`, margin: [0, 8, 0, 0] }
        : { text: "" },
      {
        text: `หมายเหตุ: ชำระค่ามัดจำและส่งสลิปทาง ${CONTACT.lineLabel} ส่วนยอดที่เหลือชำระหน้าเคาน์เตอร์ในวันที่ใช้ห้องประชุม  โทร ${CONTACT.phoneDisplay}`,
        italics: true,
        margin: [0, 12, 0, 0],
      },
    ],
  };
}

/** Lazy-loads pdfmake + the Thai font (~1.4 MB) only when the user asks for a PDF. */
export async function openQuotationPdf(b: SavedBooking): Promise<void> {
  const [{ default: pdfMake }, { default: vfs }] = await Promise.all([
    import("pdfmake/build/pdfmake"),
    import("./thsarabun-vfs.json"),
  ]);
  pdfMake.vfs = vfs as Record<string, string>;
  pdfMake.fonts = {
    THSarabunNew: {
      normal: "THSarabunNew.ttf",
      bold: "THSarabunNew Bold.ttf",
      italics: "THSarabunNew Italic.ttf",
      bolditalics: "THSarabunNew BoldItalic.ttf",
    },
  };
  pdfMake.createPdf(buildDocument(b)).download(`TENX-booking-${b.localId}.pdf`);
}
