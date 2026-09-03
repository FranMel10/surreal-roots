"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/admin/login";

  if (isLoginPage) {
    // La pantalla de login no debe mostrar la nav de admin (todavía no hay
    // sesión) ni el banner viejo de "sin autenticación" (ya no aplica).
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
        <main>{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <header className="px-6 py-4 border-b border-[var(--border)] flex items-center gap-6">
        <h1 className="font-display text-lg">Admin — Surreal Roots</h1>
        <nav className="flex gap-4 text-sm flex-wrap">
          <Link href="/admin" className="hover:text-clay transition-colors">
            Inicio
          </Link>
          <Link href="/admin/productos" className="hover:text-clay transition-colors">
            Productos
          </Link>
          <Link href="/admin/categorias" className="hover:text-clay transition-colors">
            Categorías
          </Link>
          <Link href="/admin/cashback-rules" className="hover:text-clay transition-colors">
            Cashback
          </Link>
          <Link href="/admin/aliados" className="hover:text-clay transition-colors">
            Aliados
          </Link>
          <Link href="/admin/aliados/validar" className="hover:text-clay transition-colors">
            Validar
          </Link>
          <Link href="/admin/recompensas" className="hover:text-clay transition-colors">
            Recompensas
          </Link>
          <Link href="/admin/pedidos" className="hover:text-clay transition-colors">
            Pedidos
          </Link>
          <Link href="/admin/usuarios" className="hover:text-clay transition-colors">
            Usuarios
          </Link>
        </nav>
      </header>

      <main>{children}</main>
    </div>
  );
}