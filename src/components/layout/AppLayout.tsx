import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { CalendarCheck2, LayoutGrid, MessageCircle, Phone } from "lucide-react";
import { BRAND, CONTACT, FOOTER_TEXT } from "@/config/constants";
import { cn } from "@/lib/cn";
import logo from "@/assets/tenx-logo.jpg";

const nav = [
  { to: "/", label: "ห้องประชุม", icon: LayoutGrid, end: true },
  { to: "/bookings", label: "การจองของฉัน", icon: CalendarCheck2, end: false },
];

export function AppLayout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-white/80 backdrop-blur-lg">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <img src={logo} alt={BRAND.name} className="size-9 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 leading-tight">
              <div className="text-[15px] font-semibold tracking-[0.2em] text-ink">{BRAND.name}</div>
              <div className="truncate text-[11px] text-stone-500">{BRAND.tagline}</div>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 sm:flex">
            {nav.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition",
                    isActive ? "bg-stone-100 text-ink" : "text-stone-500 hover:text-ink",
                  )
                }
              >
                <Icon className="size-4" />
                {label}
              </NavLink>
            ))}
          </nav>

          <a
            href={`tel:${CONTACT.phone}`}
            className="flex items-center gap-2 rounded-xl bg-ink px-3.5 py-2 text-sm font-medium text-white hover:bg-stone-800"
          >
            <Phone className="size-4" />
            <span className="hidden md:inline">{CONTACT.phoneDisplay}</span>
            <span className="md:hidden">โทร</span>
          </a>
        </div>
      </header>

      <main className="flex-1 pb-24 sm:pb-0">
        <Outlet />
      </main>

      <footer className="mt-16 border-t border-stone-200/70 bg-white">
        <div className="container-page flex flex-col gap-4 py-8 text-sm text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="font-semibold text-ink">{BRAND.tagline}</span>
            <div className="mt-1 text-xs">จองห้องประชุม / ห้องทำงาน · เปิดให้บริการทุกวัน 08:00 – 22:00 น.</div>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={`tel:${CONTACT.phone}`} className="flex items-center gap-1.5 hover:text-ink">
              <Phone className="size-4" /> {CONTACT.phoneDisplay}
            </a>
            <a href={CONTACT.lineUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-ink">
              <MessageCircle className="size-4" /> {CONTACT.lineLabel}
            </a>
          </div>
        </div>
        {/* phones: two stacked lines · wider: one line with a dot between */}
        <p className="flex flex-col items-center gap-x-1.5 border-t border-stone-100 px-4 py-3 text-center text-xs text-stone-400 sm:flex-row sm:justify-center">
          <span>{FOOTER_TEXT.developer}</span>
          <span aria-hidden className="hidden sm:inline">
            ·
          </span>
          <span>{FOOTER_TEXT.copyright}</span>
        </p>
      </footer>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
        <div className="grid grid-cols-3">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn("flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium", isActive ? "text-ink" : "text-stone-400")
              }
            >
              <Icon className="size-5" />
              {label}
            </NavLink>
          ))}
          <a
            href={CONTACT.lineUrl}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-stone-400"
          >
            <MessageCircle className="size-5" />
            LINE
          </a>
        </div>
      </nav>
    </div>
  );
}
