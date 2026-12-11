"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin/merch", label: "Resumen" },
  { href: "/admin/merch/productos", label: "Productos" },
  { href: "/admin/merch/categorias", label: "Categorías" },
  { href: "/admin/merch/pedidos", label: "Pedidos" },
  { href: "/admin/merch/envio", label: "Envío" },
];

export function MerchAdminNav() {
  const pathname = usePathname();
  return (
    <nav className="mb-6 flex gap-2 overflow-x-auto text-sm">
      {LINKS.map((link) => {
        const active = link.href === "/admin/merch" ? pathname === link.href : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`shrink-0 rounded-full px-3 py-1.5 ${active ? "bg-espresso-900 text-cream" : "border border-[var(--border)]"}`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
