import Link from "next/link";
import { SiteHeader } from "@/components/home/SiteHeader";

export default function TerminosPage() {
  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen">
      <SiteHeader />
      <article className="max-w-xl mx-auto px-6 py-12 text-sm leading-relaxed space-y-4">
        <h1 className="font-display text-3xl mb-2">Condiciones de uso</h1>
        <p className="text-espresso-400 dark:text-espresso-100">Surreal Roots Coffee · El Salvador</p>
        <p>
          Al usar surrealrootscoffee.com o la app, aceptás estas condiciones. El menú se puede ver sin
          cuenta; para pedir y para beneficios hace falta registrarte (correo o Google).
        </p>
        <h2 className="font-display text-xl pt-4">Pedidos y pagos</h2>
        <p>
          Los precios y disponibilidad pueden cambiar. Pickup y delivery según las sucursales y zonas que
          mostremos al ordenar. El pago lo procesa Wompi.
        </p>
        <h2 className="font-display text-xl pt-4">Beneficios</h2>
        <p>
          Puntos, cashback, café de bienvenida y descuentos (por ejemplo primera libra) son promociones de
          la casa, con sus propias reglas. No se mezclan entre sí. Podemos cambiarlos o retirarlos.
        </p>
        <h2 className="font-display text-xl pt-4">Cuenta</h2>
        <p>
          Sos responsable del acceso a tu correo o a tu cuenta de Google. El uso de la app es para clientes
          finales, no para abuso ni scraping.
        </p>
        <p>
          <Link href="/privacidad" className="text-clay underline">
            Política de privacidad
          </Link>
          {" · "}
          <Link href="/" className="text-clay underline">
            Inicio
          </Link>
        </p>
      </article>
    </div>
  );
}
