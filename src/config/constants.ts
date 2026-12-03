export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://assessmentsapi-317162740896.asia-southeast3.run.app/tenx";

export const BRAND = {
  name: "TEN X",
  tagline: "TEN X Coffee & Co-Working Space",
} as const;

export const FOOTER_TEXT = {
  developer: "Developed by DRiFT Suttisak",
  copyright: "Copyright © ONE LEASING 2026",
} as const;

export const CONTACT = {
  phone: "0869966998",
  phoneDisplay: "086-996-6998",
  lineUrl: "https://lin.ee/znZ8VY0",
  lineLabel: "LINE Official TEN X",
} as const;

/** Business rules carried over from the legacy booking form */
export const BUSINESS_HOURS = {
  open: "08:00",
  close: "22:00",
  /** Latest selectable start time (legacy picker allowed hours 08–20, 30-minute steps) */
  lastStart: "20:30",
  lunchStart: "12:00",
  lunchEnd: "13:00",
  slotStepMinutes: 30,
  /** An 8-hour booking is a "full day" — the lunch hour is not counted */
  fullDayHours: 8,
} as const;

export const ROOM_SIZES = [
  { value: "All", label: "ทั้งหมด" },
  { value: "Small", label: "ห้องเล็ก" },
  { value: "Medium", label: "ห้องกลาง" },
  { value: "Large", label: "ห้องใหญ่" },
] as const;

export const SIZE_LABEL: Record<string, string> = {
  Small: "ห้องเล็ก",
  Medium: "ห้องกลาง",
  Large: "ห้องใหญ่",
};

export const AMENITY_CATEGORY_ORDER = ["Display", "Sound", "Video Conferencing", "Other"];

export const AMENITY_CATEGORY_LABEL: Record<string, string> = {
  Display: "จอแสดงผล",
  Sound: "ระบบเสียง",
  "Video Conferencing": "ประชุมทางไกล",
  Other: "อื่น ๆ",
};

/** How many days ahead the quick date strip shows */
export const DATE_STRIP_DAYS = 14;
