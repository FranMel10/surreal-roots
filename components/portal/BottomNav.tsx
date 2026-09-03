"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ICONS: Record<string, React.ReactNode> = {
  home: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 11.5 12 4l8 7.5" />
      <path d="M6 10v9h12v-9" />
    </svg>
  ),
  menu: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 7h16M4 12h16M4 17h10" />
    </svg>
  ),
  orders: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M6 3h12l1 5H5l1-5Z" />
      <path d="M5 8v12h14V8" />
      <path d="M9 12h6" />
    </svg>
  ),
  rewards: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="4" y="9" width="16" height="11" rx="1" />
      <path d="M4 13h16M12 9v11" />
      <path d="M12 9c-1.7 0-3-1-3-2.5S9.8 4 11 4c1.5 0 1 3 1 5Zm0 0c1.7 0 3-1 3-2.5S13.2 4 12 4c-1.5 0-1 3-1 5Z" />
    </svg>
  ),
  profile: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" />
    </svg>
  ),
};

const ITEMS = [
  { href: "/portal", label: "Inicio", icon: "home" },
  { href: "/menu", label: "Menú", icon: "menu" },
  { href: "/portal/pedidos", label: "Pedidos", icon: "orders" },
  { href: "/portal/premios", label: "Premios", icon: "rewards" },
  { href: "/portal/perfil", label: "Perfil", icon: "profile" },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-[var(--bg)] border-t border-[var(--border)] flex">
      {ITEMS.map((item) => {
        const active = item.href === "/portal" ? pathname === "/portal" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            prefetch={item.href.startsWith("/portal") ? false : undefined}
            className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs transition-colors ${
              active ? "text-clay" : "text-espresso-400 dark:text-espresso-100"
            }`}
          >
            {ICONS[item.icon]}
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
