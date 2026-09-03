import Link from "next/link";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { SignedIn, SignedOut } from "@clerk/nextjs";

export default function HomePage() {
  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen">
      <header className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
        <span className="font-display text-xl tracking-tight">Surreal Roots</span>
        <nav className="flex items-center gap-6 text-sm">
          <Link href="/menu">Menú</Link>
          <Link href="/aliados">Aliados</Link>
          <SignedIn>
            <Link href="/portal">Portal</Link>
          </SignedIn>
          <SignedOut>
            <Link href="/afiliate">Afiliate</Link>
          </SignedOut>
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
          Mirate el menú sin compromiso. Pickup o delivery. La cuenta es con tu correo, y solo cuando
          vas a pedir o cuando te afiliás.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/menu"
            className="inline-block rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-8 py-3 font-medium hover:opacity-90 transition-opacity"
          >
            Ver menú
          </Link>
          <Link
            href="/afiliate"
            className="inline-block rounded-md border border-[var(--fg)] text-[var(--fg)] px-8 py-3 font-medium hover:border-clay hover:text-clay transition-colors"
          >
            Afiliate a Surreal Roots
          </Link>
        </div>
      </section>
    </div>
  );
}
