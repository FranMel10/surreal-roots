import Link from "next/link";
import { SiteHeader } from "@/components/home/SiteHeader";

export default function PrivacidadPage() {
  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen">
      <SiteHeader />
      <article className="max-w-xl mx-auto px-6 py-12 text-sm leading-relaxed space-y-4">
        <h1 className="font-display text-3xl mb-2">Política de privacidad</h1>
        <p className="text-espresso-400 dark:text-espresso-100">Surreal Roots Coffee · El Salvador</p>
        <p>
          Esta app es de Surreal Roots Coffee. La usás para ver el menú, crear cuenta, pedir café (pickup o
          delivery) y usar beneficios (puntos, cashback, premios).
        </p>
        <h2 className="font-display text-xl pt-4">Qué datos usamos</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>Correo y, si lo das, nombre, cumpleaños y teléfono.</li>
          <li>Si entras con Google: nombre y correo que Google nos comparte.</li>
          <li>Pedidos, dirección de entrega si pedís delivery, y saldo de puntos o cashback.</li>
          <li>Pago a través de Wompi; no guardamos el número completo de tu tarjeta.</li>
        </ul>
        <h2 className="font-display text-xl pt-4">Para qué</h2>
        <p>
          Para atender tu pedido, tu cuenta y los beneficios de la casa. No vendemos tu lista de clientes.
        </p>
        <h2 className="font-display text-xl pt-4">Quién más interviene</h2>
        <p>
          Clerk (inicio de sesión), Google (si usás Continuar con Google), Supabase (base de datos) y Wompi
          (pagos). Cada uno trata datos según su propio servicio.
        </p>
        <p>
          Preguntas: escribí a Surreal Roots Coffee desde el local o el correo con el que te registraste.
        </p>
        <p>
          <Link href="/terminos" className="text-clay underline">
            Condiciones de uso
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
