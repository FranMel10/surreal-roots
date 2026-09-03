import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/home/SiteHeader";

export default function HomePage() {
  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen">
      <SiteHeader />

      <section className="relative min-h-[78vh] sm:min-h-[85vh] flex items-end">
        <Image
          src="/images/home-banner.jpg"
          alt="Gatos de tres ojos en un cafetal, ilustración surrealista de Surreal Roots"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_30%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso-900 via-espresso-900/55 to-espresso-900/20" />

        <div className="relative z-10 w-full px-4 sm:px-6 pb-12 sm:pb-16 pt-24 max-w-2xl mx-auto text-center text-cream">
          <p className="text-clay text-xs sm:text-sm uppercase tracking-widest mb-3">Surreal Roots Coffee</p>
          <h1 className="font-display text-3xl sm:text-5xl leading-tight mb-4 sm:mb-6">
            Ordená tu café.
            <br />
            Ganá con cada pedido.
          </h1>
          <p className="text-cream/85 text-sm sm:text-base mb-8 sm:mb-10">
            Mirate el menú sin compromiso. Pickup o delivery. La cuenta es con tu correo, y solo cuando
            vas a pedir o cuando te afiliás.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/menu"
              className="inline-block rounded-md bg-cream text-espresso-900 px-8 py-3 font-medium hover:opacity-90 transition-opacity"
            >
              Ver menú
            </Link>
            <Link
              href="/afiliate"
              className="inline-block rounded-md border border-cream/80 text-cream px-8 py-3 font-medium hover:border-clay hover:text-clay transition-colors"
            >
              Afiliate a Surreal Roots
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
