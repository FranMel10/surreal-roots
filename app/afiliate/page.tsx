import Link from "next/link";
import { SiteHeader } from "@/components/home/SiteHeader";
import { AffiliateInquiryForm } from "@/components/home/AffiliateInquiryForm";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/site";
import { SiteFooter } from "@/components/legal/SiteFooter";

const BENEFITS = [
  {
    title: "Puntos Surreal",
    body: "Los canjeás por productos en Premios: marcas asociadas y regalos de la casa. Un código, se valida en caja.",
  },
  {
    title: "Cashback en dólares",
    body: "Lo usás en cualquier compra, menos en promociones ya establecidas — como el 15% de la primera libra y otras ofertas fijadas.",
  },
  {
    title: "Ruleta Surreal",
    body: "Un giro cada 24 horas. Sumás puntos Surreal para acercarte a esos regalos, todos los días un poquito más.",
  },
  {
    title: "Café de altura, a tu casa",
    body: "Lotes de distintas fincas de El Salvador y la región. Pickup en tiendas asociadas o delivery: agregás la dirección y te lo dejamos en la puerta.",
  },
  {
    title: "Vendé la marca y ganá",
    body: "Al asociarte obtenés ganancia inmediata. Bastá con compartir la app: te capacitamos y cobrás comisión por cada orden que entre por tu recomendación o referido.",
  },
] as const;

export default function AffiliatePage() {
  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen">
      <SiteHeader />
      <div className="px-6 py-12">
        <div className="max-w-xl mx-auto">
          <p className="text-clay text-sm uppercase tracking-widest mb-3">Tu lugar en la casa</p>
          <h1 className="font-display text-3xl sm:text-4xl leading-tight mb-4">Afiliate a Surreal Roots</h1>
          <p className="text-espresso-400 dark:text-espresso-100 mb-8">
            El café de las mejores fincas de El Salvador y la región, y un círculo que te devuelve valor:
            puntos, cashback, ruleta y comisión si recomendás la marca. La cuenta es con tu correo. Entrá
            a la casa y empezá a ganar con cada taza — la tuya o la de alguien que invitaste.
          </p>

          <div className="grid gap-4 mb-10">
            {BENEFITS.map((item) => (
              <div
                key={item.title}
                className="sr-lift rounded-[20px] border border-[var(--border)] bg-[var(--card)] p-5"
              >
                <p className="font-medium mb-1">{item.title}</p>
                <p className="text-sm text-espresso-400 dark:text-espresso-100">{item.body}</p>
              </div>
            ))}
          </div>

          <Link
            href="#sumate"
            className="sr-press block text-center w-full rounded-full border border-[#C5A572] text-[#C5A572] px-8 py-3 font-medium mb-3"
          >
            Tengo un local o quiero vender
          </Link>
          <Link
            href="/sign-up?redirect_url=/portal/perfil"
            className="sr-press block text-center w-full rounded-full bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-8 py-3 font-medium mb-3"
          >
            Crear cuenta con correo
          </Link>
          <p className="text-center text-sm text-espresso-400 dark:text-espresso-100 mb-8">
            ¿Ya tenés cuenta?{" "}
            <Link href="/sign-in?redirect_url=/portal/perfil" className="text-clay sr-press inline-block">
              Entrá
            </Link>
          </p>
          <p className="text-center text-sm">
            <Link href="/menu" className="sr-press inline-block hover:text-clay">
              Seguir viendo el menú sin afiliarme
            </Link>
          </p>

          <section id="sumate" className="mt-14 scroll-mt-8 rounded-[24px] border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6">
            <p className="text-clay text-xs uppercase tracking-[0.22em] mb-2">Local o vendedor</p>
            <h2 className="font-display text-2xl mb-2">Pedí información</h2>
            <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-6">
              Si querés sumar tu local o vender Surreal Roots como asociado, dejanos tus datos. Francisco
              recibe el mensaje y te escribe.
            </p>
            <AffiliateInquiryForm />
          </section>

          <p className="text-center text-sm mt-8">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="sr-press inline-block text-espresso-400 hover:text-clay dark:text-espresso-100"
            >
              Instagram {INSTAGRAM_HANDLE}
            </a>
          </p>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
