import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SoyamarketWheel } from "@/components/feria/SoyamarketWheel";

export const metadata: Metadata = {
  title: "Ruleta en SOYAMARKET — Surreal Roots Coffee",
  description:
    "Ruleta en SOYAMARKET en colaboración con Surreal Roots Coffee. Sticker, 10% de descuento, un ticket extra o una sorpresita.",
};

const PRIZE_CHIPS = ["Sticker", "10% de descuento", "Ticket extra", "Sorpresita"] as const;

export default function SoyamarketPage() {
  return (
    <div className="sr-app min-h-dvh text-cream">
      <header className="px-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-4">
          <Link href="/" className="sr-press font-display text-lg tracking-tight">
            Surreal Roots
          </Link>
          <Link href="/menu" className="sr-press text-sm text-cream/70">
            Menú
          </Link>
        </div>
      </header>

      <main className="px-5 pt-8 pb-[max(2.5rem,env(safe-area-inset-bottom))] max-w-lg mx-auto grid gap-6">
        <div className="text-center">
          <div className="mx-auto mb-5 w-[min(100%,340px)] overflow-hidden rounded-[22px] bg-white px-3 py-3 shadow-[0_16px_40px_rgba(0,0,0,0.35)]">
            <Image
              src="/images/soyamarket-logo.png"
              alt="SoyaMarket. ¡Gana premios!"
              width={595}
              height={262}
              priority
              className="h-auto w-full"
            />
          </div>
          <h1 className="font-display text-[2.6rem] sm:text-5xl leading-[0.95] text-cream">
            Ruleta en SOYAMARKET
          </h1>
          <p className="mt-3 text-sm sm:text-base text-cream/75">en colaboración con Surreal Roots Coffee</p>
          <ul className="mt-5 flex flex-wrap justify-center gap-2">
            {PRIZE_CHIPS.map((chip) => (
              <li
                key={chip}
                className="rounded-full border border-[var(--gold)]/35 px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-cream/80"
              >
                {chip}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-cream/45">Un giro por persona. Los cuatro premios salen con la misma chance.</p>
        </div>

        <SoyamarketWheel />
      </main>
    </div>
  );
}
