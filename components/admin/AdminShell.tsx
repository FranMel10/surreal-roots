"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { AdminNavItem } from "@/lib/staff/access";

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  if (href === "/admin/aliados") {
    return pathname.startsWith("/admin/aliados") && !pathname.startsWith("/admin/aliados/validar");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavIcon({ label }: { label: string }) {
  const common = {
    viewBox: "0 0 24 24",
    className: "w-5 h-5 shrink-0",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (label) {
    case "Inicio":
      return (
        <svg {...common}>
          <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" />
        </svg>
      );
    case "Pedidos":
      return (
        <svg {...common}>
          <path d="M6 7h12l-1 13H7L6 7z" />
          <path d="M9 7V5a3 3 0 0 1 6 0v2" />
        </svg>
      );
    case "Ventas":
      return (
        <svg {...common}>
          <path d="M4 7h16v12H4z" />
          <path d="M8 7V5h8v2M8 12h8M8 16h5" />
        </svg>
      );
    case "Inventario":
      return (
        <svg {...common}>
          <path d="M4 8h16v11H4z" />
          <path d="M8 8V6h8v2M4 13h16" />
        </svg>
      );
    case "Producción":
      return (
        <svg {...common}>
          <path d="M4 16V8l8-4 8 4v8l-8 4z" />
          <path d="M12 12v8M12 12 4 8M12 12l8-4" />
        </svg>
      );
    case "Ferias":
      return (
        <svg {...common}>
          <path d="M5 20V9M12 20V4M19 20v-7" />
          <path d="M3 20h18" />
        </svg>
      );
    case "Compras":
      return (
        <svg {...common}>
          <path d="M6 7h12l-1 12H7L6 7z" />
          <path d="M9 7a3 3 0 0 1 6 0" />
        </svg>
      );
    case "Finanzas":
      return (
        <svg {...common}>
          <rect x="3" y="6" width="18" height="12" rx="2" />
          <path d="M3 10h18" />
        </svg>
      );
    case "Equipo":
      return (
        <svg {...common}>
          <circle cx="9" cy="9" r="3" />
          <circle cx="16" cy="10" r="2.2" />
          <path d="M4 19c.6-2.6 2.6-4 5-4s4.4 1.4 5 4M14.5 15.2c1.6.2 2.8 1.2 3.5 2.8" />
        </svg>
      );
    case "Surreal Merch":
      return (
        <svg {...common}>
          <path d="M8 8h8v11H8z" />
          <path d="M8 8c0-2.2 1.8-4 4-4s4 1.8 4 4" />
        </svg>
      );
    case "Productos":
      return (
        <svg {...common}>
          <path d="M4 8h16v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8z" />
          <path d="M8 8V6a4 4 0 0 1 8 0v2" />
        </svg>
      );
    case "Categorías":
      return (
        <svg {...common}>
          <path d="M4 7h7v5H4zM13 7h7v5h-7zM4 14h7v5H4zM13 14h7v5h-7z" />
        </svg>
      );
    case "Cashback":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v8M9.5 9.5c.6-.8 1.5-1.2 2.5-1.2 1.6 0 2.6.9 2.6 2.1S13.6 12.4 12 12.4s-2.6.8-2.6 2.1 1.1 2.2 2.6 2.2c1 0 1.9-.4 2.5-1.2" />
        </svg>
      );
    case "Vouchers":
      return (
        <svg {...common}>
          <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h11A2.5 2.5 0 0 1 20 8.5V11a2 2 0 0 0 0 2v2.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 15.5V13a2 2 0 0 0 0-2z" />
          <path d="M12 6v12" />
        </svg>
      );
    case "Recompensas":
      return (
        <svg {...common}>
          <path d="M4 12h16v8H4zM4 12V9h16v3M12 9v11" />
          <path d="M12 9c-2 0-3-2.2-2-3.4S12 6.2 12 9c0-2.8 1.2-4.2 2-3.4S14 9 12 9z" />
        </svg>
      );
    case "Usuarios":
      return (
        <svg {...common}>
          <circle cx="9" cy="9" r="3" />
          <path d="M4 19c.6-2.6 2.6-4 5-4s4.4 1.4 5 4" />
          <circle cx="17" cy="9" r="2.2" />
          <path d="M16 15.2c1.8.3 3.2 1.5 3.8 3.3" />
        </svg>
      );
    case "Aliados":
      return (
        <svg {...common}>
          <path d="M4 10h16v9H4z" />
          <path d="M7 10V7l5-3 5 3v3M10 19v-5h4v5" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <path d="m8.5 12.5 2.2 2.2 4.8-5" />
        </svg>
      );
  }
}

function Brand() {
  return (
    <div className="px-5 pt-6 pb-4">
      <p className="font-display text-[1.7rem] leading-none tracking-tight">Surreal Roots</p>
      <p className="mt-1.5 text-[10px] tracking-[0.28em] text-espresso-400 dark:text-espresso-100">COFFEE</p>
    </div>
  );
}

function NavLinks({
  items,
  pathname,
  pendingOrders,
  onNavigate,
}: {
  items: AdminNavItem[];
  pathname: string;
  pendingOrders: number;
  onNavigate?: () => void;
}) {
  return (
    <nav className="grid gap-1 px-3">
      {items.map((item) => {
        const active = isActive(pathname, item.href, item.exact);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
              active
                ? "bg-white text-espresso-900 shadow-sm dark:bg-espresso-700 dark:text-cream"
                : "text-espresso-700 hover:bg-white/70 dark:text-espresso-100 dark:hover:bg-white/5"
            }`}
          >
            <NavIcon label={item.label} />
            <span className="flex-1">{item.label}</span>
            {item.href === "/admin/pedidos" && pendingOrders > 0 && (
              <span className="min-w-5 h-5 px-1.5 rounded-full bg-clay text-white text-[11px] font-medium grid place-items-center">
                {pendingOrders > 99 ? "99+" : pendingOrders}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function SideFooter({
  staffName,
  roleLabel,
}: {
  staffName: string;
  roleLabel: string;
}) {
  const [leaving, setLeaving] = useState(false);

  async function logout() {
    setLeaving(true);
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  }

  return (
    <div className="mt-auto px-5 py-6">
      <p className="truncate text-sm font-medium">{staffName}</p>
      <p className="text-xs text-espresso-400 dark:text-espresso-100">{roleLabel}</p>
      <button
        type="button"
        onClick={logout}
        disabled={leaving}
        className="mt-3 text-sm text-clay disabled:opacity-50"
      >
        {leaving ? "Saliendo..." : "Cerrar sesión"}
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/surreal-roots-app-logo.jpg"
        alt=""
        className="mt-5 w-16 h-16 rounded-2xl object-cover"
      />
    </div>
  );
}

export function AdminShell({
  pendingOrders,
  nav,
  staffName,
  roleLabel,
  children,
}: {
  pendingOrders: number;
  nav: AdminNavItem[];
  staffName: string;
  roleLabel: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const current = nav.find((item) => isActive(pathname, item.href, item.exact));

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (pathname === "/admin/login") {
    return <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-[#F6F1EA] text-[var(--fg)] dark:bg-[var(--bg)] lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden lg:border-r lg:border-[var(--border)] lg:bg-[#F3EBE3] dark:lg:bg-[#1A1410]">
        <Brand />
        <div className="flex-1 overflow-y-auto">
          <NavLinks items={nav} pathname={pathname} pendingOrders={pendingOrders} />
        </div>
        <SideFooter staffName={staffName} roleLabel={roleLabel} />
      </aside>

      <div className="min-w-0">
        <header className="lg:hidden sticky top-0 z-30 flex items-center gap-3 border-b border-[var(--border)] bg-[#F6F1EA]/95 px-4 py-3 backdrop-blur dark:bg-[var(--bg)]/95">
          <button
            type="button"
            aria-expanded={open}
            aria-label="Abrir menú"
            onClick={() => setOpen(true)}
            className="relative grid h-10 w-10 place-items-center rounded-xl border border-[var(--border)] bg-white dark:bg-[var(--card)]"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
            {pendingOrders > 0 && (
              <span className="absolute -right-1 -top-1 min-w-5 h-5 px-1 rounded-full bg-clay text-white text-[11px] grid place-items-center">
                {pendingOrders > 9 ? "9+" : pendingOrders}
              </span>
            )}
          </button>
          <div className="min-w-0">
            <p className="font-display text-lg leading-none">Surreal Roots</p>
            <p className="text-xs text-espresso-400 dark:text-espresso-100 truncate">{current?.label ?? "Admin"}</p>
          </div>
        </header>

        {open && (
          <div className="lg:hidden fixed inset-0 z-50">
            <button
              type="button"
              aria-label="Cerrar menú"
              className="absolute inset-0 bg-black/40"
              onClick={() => setOpen(false)}
            />
            <aside className="relative flex h-full w-[min(280px,86vw)] flex-col overflow-hidden bg-[#F3EBE3] text-[var(--fg)] shadow-xl dark:bg-[#1A1410]">
              <div className="flex items-start justify-between">
                <Brand />
                <button
                  type="button"
                  aria-label="Cerrar menú"
                  onClick={() => setOpen(false)}
                  className="mr-3 mt-5 grid h-10 w-10 place-items-center rounded-xl"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <NavLinks items={nav} pathname={pathname} pendingOrders={pendingOrders} onNavigate={() => setOpen(false)} />
              </div>
              <SideFooter staffName={staffName} roleLabel={roleLabel} />
            </aside>
          </div>
        )}

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
