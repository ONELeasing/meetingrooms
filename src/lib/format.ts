import dayjs from "dayjs";
import "dayjs/locale/th";
import buddhistEra from "dayjs/plugin/buddhistEra";

dayjs.extend(buddhistEra);

export const toNumber = (v: unknown): number => {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? 0));
  return Number.isFinite(n) ? n : 0;
};

/** 1500 -> "1,500" / 1500.5 -> "1,500.50" */
export const formatBaht = (amount: unknown): string => {
  const n = toNumber(amount);
  const hasFraction = Math.round(n * 100) % 100 !== 0;
  return n.toLocaleString("th-TH", {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  });
};

/** Always 2 decimals — used on receipts/PDF */
export const formatBaht2 = (amount: unknown): string =>
  toNumber(amount).toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatThaiDate = (date: string | dayjs.Dayjs, pattern = "ddd D MMM BBBB") =>
  dayjs(date).locale("th").format(pattern);

export const formatHours = (h: number) => (Number.isInteger(h) ? `${h}` : h.toFixed(1));

export const hhmm = (time: string) => time.slice(0, 5);

/** Treats null / "" / "-" placeholders from the API as empty */
export const cleanText = (s: string | null | undefined): string | null => {
  const t = (s ?? "").trim();
  return t && t !== "-" ? t : null;
};
