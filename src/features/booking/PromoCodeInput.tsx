import { useState } from "react";
import { BadgePercent, CheckCircle2, X, XCircle } from "lucide-react";
import { fetchPromotion } from "@/api/endpoints";
import { getErrorMessage } from "@/api/client";
import { promotionStatus } from "@/lib/pricing";
import { Button } from "@/components/ui/Button";
import type { Promotion } from "@/types";

export function PromoCodeInput({
  applied,
  onApply,
}: {
  applied: Promotion | null;
  onApply: (p: Promotion | null) => void;
}) {
  const [code, setCode] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const check = async () => {
    if (!code.trim()) return;
    setChecking(true);
    setError(null);
    try {
      const promo = await fetchPromotion(code.trim().toUpperCase());
      const status = promotionStatus(promo);
      if (status === "valid") onApply(promo);
      else setError(status === "expired" ? "โค้ดนี้หมดอายุ หรือใช้สิทธิ์ครบแล้ว" : "ไม่พบโปรโมชั่นสำหรับโค้ดนี้");
    } catch (e) {
      setError(getErrorMessage(e, "ไม่พบโปรโมชั่นสำหรับโค้ดนี้"));
    } finally {
      setChecking(false);
    }
  };

  if (applied) {
    return (
      <div className="flex items-start gap-3 rounded-2xl bg-emerald-50 p-3.5 text-sm ring-1 ring-emerald-200/70">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
        <div className="flex-1">
          <div className="font-medium text-emerald-800">
            ใช้โค้ด {code.toUpperCase() || applied.code} · ลด {Number(applied.discount)}%
          </div>
          {applied.description && <div className="text-emerald-700">{applied.description}</div>}
        </div>
        <button
          type="button"
          onClick={() => {
            onApply(null);
            setCode("");
          }}
          className="grid size-7 place-items-center rounded-full text-emerald-700 hover:bg-emerald-100"
          aria-label="ยกเลิกโค้ด"
        >
          <X className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <BadgePercent className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-stone-400" />
          <input
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                check();
              }
            }}
            placeholder="กรอกโค้ดส่วนลด (ถ้ามี)"
            className="h-11 w-full rounded-xl border-0 bg-white pl-11 pr-3 text-[15px] uppercase ring-1 ring-stone-200 placeholder:normal-case placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <Button variant="secondary" onClick={check} loading={checking} disabled={!code.trim()}>
          ใช้โค้ด
        </Button>
      </div>
      {error && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
          <XCircle className="size-4" /> {error}
        </p>
      )}
    </div>
  );
}
