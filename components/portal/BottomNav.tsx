"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ICONS: Record<string, React.ReactNode> = {
  home: (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85">
      <path d="M4 11.5 12 4l8 7.5" />
      <path d="M6 10v9h12v-9" />
    </svg>
  ),
  menu: (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85">
      <path d="M8 8h8v11H8z" />
      <path d="M8 8c0-2.2 1.8-4 4-4s4 1.8 4 4" />
      <path d="M8 12h3" />
    </svg>
  ),
  rewards: (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85">
      <rect x="4" y="10" width="16" height="10" rx="1.5" />
      <path d="M12 10v10M4 14h16" />
      <path d="M12 10c-2 0-3.5-1.2-3.5-2.7S10 5 12 7c2-2 3.5-.8 3.5 .3S14 10 12 10Z" />
    </svg>
  ),
  orders: (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85">
      <path d="M8 4h8l1.5 3H6.5L8 4Z" />
      <path d="M7 7v13h10V7" />
      <path d="M9 11h6M9 15h4" />
    </svg>
  ),
  profile: (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85">
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 19c1.4-3.2 3.9-5 7-5s5.6 1.8 7 5" />
    </svg>
  ),
};

const ITEMS = [
  { href: "/portal", label: "Inicio", icon: "home" },
  { href: "/menu", label: "Menú", icon: "menu" },
  { href: "/portal/premios", label: "Premios", icon: "rewards" },
  { href: "/portal/pedidos", label: "Pedidos", icon: "orders" },
  { href: "/portal/perfil", label: "Perfil", icon: "profile" },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="sr-app fixed bottom-0 inset-x-0 z-40 bg-[#100c0a]/95 backdrop-blur-md border-t border-[var(--border)] pb-[env(safe-area-inset-bottom)]">
      <div className="max-w-2xl mx-auto flex">
        {ITEMS.map((item) => {
          const active = item.href === "/portal" ? pathname === "/portal" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={item.href.startsWith("/portal") ? false : undefined}
              className={`sr-press flex-1 flex flex-col items-center gap-1 py-2.5 text-[10px] tracking-wide transition-colors ${
                active ? "text-[var(--gold)]" : "text-cream/45"
              }`}
            >
              {ICONS[item.icon]}
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
