import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/misc";

export function NotFoundPage() {
  return (
    <div className="container-page py-16">
      <EmptyState
        icon={<Compass className="size-6" />}
        title="ไม่พบหน้าที่คุณต้องการ"
        description="ลิงก์อาจไม่ถูกต้อง หรือหน้านี้ถูกย้ายแล้ว"
        action={
          <Link to="/" className={buttonClass("primary")}>
            กลับหน้าแรก
          </Link>
        }
      />
    </div>
  );
}
