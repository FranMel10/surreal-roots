import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/home/SiteHeader";
import { getCurrentCustomerId } from "@/lib/customer";

const OFFER = [
  {
    title: "Café de feria",
    body: "Creás perfil (nombre y cumpleaños) y te sale un código de un uso. Lo validamos en caja.",
  },
  {
    title: "15% en tu primera libra",
    body: "Una vez por cliente, en el checkout. No es el café gratis ni el cashback.",
  },
  {
    title: "Cashback en dólares",
    body: "Se acredita al pagar. Lo usás en el próximo pedido, si querés, en el checkout.",
  },
] as const;

export default async function HomePage() {
  const customerId = await getCurrentCustomerId();
  if (customerId) redirect("/portal");

  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen">
      <SiteHeader />

      <section className="relative min-h-[78vh] sm:min-h-[88vh] flex items-end">
        <Image
          src="/images/home-banner.jpg"
          alt="Gatos de tres ojos en un cafetal, ilustración surrealista de Surreal Roots"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_30%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso-900 via-espresso-900/70 to-espresso-900/25" />

        <div className="relative z-10 w-full px-4 sm:px-6 pb-12 sm:pb-16 pt-24 max-w-3xl mx-auto text-center text-cream">
          <h1
            className="font-display text-[2.6rem] sm:text-7xl leading-[0.95] text-cream mb-2"
            style={{ textShadow: "0 2px 24px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.9)" }}
          >
            Surreal Roots
          </h1>
          <p
            className="text-[#E8C98A] text-sm sm:text-lg uppercase tracking-[0.42em] font-medium mb-8"
            style={{ textShadow: "0 2px 14px rgba(0,0,0,0.8)" }}
          >
            Coffee
          </p>
          <p className="font-display text-2xl sm:text-4xl leading-tight mb-4 sm:mb-5 drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
            Ordená tu café.
            <br />
            Ganá con cada pedido.
          </p>
          <p className="text-cream/90 text-sm sm:text-base mb-8 sm:mb-10 max-w-xl mx-auto drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
            Mirate el menú sin compromiso. Pickup o delivery. La cuenta es con tu correo, y solo cuando
            vas a pedir o cuando te afiliás.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/menu"
              className="inline-block rounded-full bg-cream text-espresso-900 px-8 py-3 font-medium hover:opacity-90 transition-opacity"
            >
              Ver menú
            </Link>
            <Link
              href="/afiliate"
              className="inline-block rounded-full border border-[#E8C98A]/80 text-[#E8C98A] px-8 py-3 font-medium hover:bg-[#E8C98A]/10 transition-colors"
            >
              Afiliate a Surreal Roots
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6 py-12 sm:py-16 max-w-4xl mx-auto">
        <h2 className="font-display text-2xl sm:text-3xl text-center mb-2">Oferta de lanzamiento</h2>
        <p className="text-sm text-espresso-400 dark:text-espresso-100 text-center mb-8 max-w-lg mx-auto">
          Tres palancas distintas. En caja no se mezclan.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          {OFFER.map((item) => (
            <div key={item.title} className="rounded-[20px] border border-[var(--border)] bg-[var(--card)] p-5">
              <p className="font-medium mb-2">{item.title}</p>
              <p className="text-sm text-espresso-400 dark:text-espresso-100">{item.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
