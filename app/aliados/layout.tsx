import Link from "next/link";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

// /aliados es pública a propósito: los aliados comparten el link y sus
// clientes ven el directorio sin registrarse. Por eso no reusa el layout de
// (shop) ni el de /portal, que redirigen a /order si no hay sesión.
export default function AliadosLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <header className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
        <Link href="/" className="font-display text-xl tracking-tight">
          Surreal Roots
        </Link>
        <nav className="flex items-center gap-6 text-sm">
          <Link href="/menu" className="hover:text-clay transition-colors">
            Menú
          </Link>
          <Link href="/portal" className="hover:text-clay transition-colors">
            Portal
          </Link>
        </nav>
        <ThemeToggle />
      </header>

      <main>{children}</main>
    </div>
  );
}
