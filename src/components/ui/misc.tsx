import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "brand" | "success" | "warning" | "danger" | "dark";
  className?: string;
}) {
  const tones = {
    neutral: "bg-stone-100 text-stone-700",
    brand: "bg-brand-100 text-brand-800",
    success: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/60",
    warning: "bg-amber-50 text-amber-800 ring-1 ring-amber-200/60",
    danger: "bg-red-50 text-red-700 ring-1 ring-red-200/60",
    dark: "bg-ink/80 text-white backdrop-blur",
  };
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium", tones[tone], className)}>
      {children}
    </span>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl bg-white shadow-soft ring-1 ring-stone-200/70", className)}>{children}</div>;
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-stone-200/70", className)} />;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-14 text-center", className)}>
      {icon && <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-brand-100 text-brand-700">{icon}</div>}
      <h3 className="text-lg font-semibold text-stone-900">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-stone-500">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function SectionTitle({ step, title, subtitle }: { step?: number; title: string; subtitle?: ReactNode }) {
  return (
    <div className="mb-4 flex items-start gap-3">
      {step !== undefined && (
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-xs font-semibold text-white">
          {step}
        </span>
      )}
      <div>
        <h3 className="font-semibold leading-7 text-stone-900">{title}</h3>
        {subtitle && <p className="text-sm text-stone-500">{subtitle}</p>}
      </div>
    </div>
  );
}
