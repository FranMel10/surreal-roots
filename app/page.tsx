import Link from "next/link";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export default function HomePage() {
  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen">
      <header className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
        <span className="font-display text-xl tracking-tight">Surreal Roots</span>
        <nav className="flex items-center gap-6 text-sm">
          <Link href="/menu">Menú</Link>
          <Link href="/aliados">Aliados</Link>
          <Link href="/portal">Portal</Link>
        </nav>
        <ThemeToggle />
      </header>

      <section className="px-6 py-16 max-w-2xl mx-auto text-center">
        <p className="text-clay text-sm uppercase tracking-widest mb-3">Surreal Roots Coffee</p>
        <h1 className="font-display text-4xl sm:text-5xl leading-tight mb-6">
          Ordená tu café.
          <br />
          Ganá con cada pedido.
        </h1>
        <p className="text-espresso-400 dark:text-espresso-100 mb-10">
          Pickup en tu sucursal más cercana o delivery a tu puerta. Verificás
          con tu número por WhatsApp — sin contraseñas.
        </p>
        <Link
          href="/order"
          className="inline-block rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-8 py-3 font-medium hover:opacity-90 transition-opacity"
        >
          Ordenar ahora
        </Link>
      </section>
    </div>
  );
}
