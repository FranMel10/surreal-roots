import Link from "next/link";
import { SiteHeader } from "@/components/home/SiteHeader";

const BENEFITS = [
  {
    title: "Cashback en cada compra",
    body: "Un porcentaje de lo que pagás vuelve a tu saldo en dólares. Lo usás en el próximo pedido, en el checkout. No se mezcla con el café de feria ni con el 15% de la libra.",
  },
  {
    title: "Puntos para canjear",
    body: "Sumás puntos con cada pago y, más adelante, al girar la ruleta. Esos puntos se canjean por productos en nuestros cafés y en comercios aliados, con un código que validamos en caja.",
  },
  {
    title: "Descuentos de lanzamiento",
    body: "Al guardar nombre y cumpleaños tenés café de feria de un uso, y 15% en tu primera libra. Tres palancas distintas: código, descuento de catálogo y saldo cashback.",
  },
  {
    title: "Café de altura, a tu casa",
    body: "Lotes de distintas fincas de El Salvador y la región. Lo pedís cuando se te antoja: pickup o delivery.",
  },
];

export default function AffiliatePage() {
  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen">
      <SiteHeader />
      <div className="px-6 py-12">
      <div className="max-w-xl mx-auto">
        <p className="text-clay text-sm uppercase tracking-widest mb-3">Es gratis</p>
        <h1 className="font-display text-3xl sm:text-4xl leading-tight mb-4">
          Afiliate a Surreal Roots
        </h1>
        <p className="text-espresso-400 dark:text-espresso-100 mb-8">
          Obtené beneficios además del mejor café de las mejores fincas de El Salvador y la región.
          No hace falta pedir hoy: el menú se mira igual. La cuenta es con tu correo.
        </p>

        <div className="grid gap-4 mb-10">
          {BENEFITS.map((item) => (
            <div key={item.title} className="rounded-md border border-[var(--border)] bg-[var(--card)] p-5">
              <p className="font-medium mb-1">{item.title}</p>
              <p className="text-sm text-espresso-400 dark:text-espresso-100">{item.body}</p>
            </div>
          ))}
        </div>

        <Link
          href="/sign-up?redirect_url=/portal/perfil"
          className="block text-center w-full rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-8 py-3 font-medium hover:opacity-90 transition-opacity mb-3"
        >
          Crear cuenta con correo
        </Link>
        <p className="text-center text-sm text-espresso-400 dark:text-espresso-100 mb-8">
          ¿Ya tenés cuenta?{" "}
          <Link href="/sign-in?redirect_url=/portal/perfil" className="text-clay">
            Entrá
          </Link>
        </p>
        <p className="text-center text-sm">
          <Link href="/menu" className="hover:text-clay">
            Seguir viendo el menú sin afiliarme
          </Link>
        </p>
      </div>
      </div>
    </div>
  );
}
