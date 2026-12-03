import axios from "axios";
import { API_BASE_URL } from "@/config/constants";

export const api = axios.create({ baseURL: API_BASE_URL, timeout: 60_000 });

export function getErrorMessage(err: unknown, fallback = "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง"): string {
  if (axios.isAxiosError(err)) {
    const msg = (err.response?.data as { message?: string } | undefined)?.message;
    if (msg) return msg;
    if (err.code === "ECONNABORTED") return "การเชื่อมต่อใช้เวลานานเกินไป กรุณาลองใหม่";
    if (!err.response) return "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบอินเทอร์เน็ต";
  }
  return fallback;
}
