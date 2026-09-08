import Link from "next/link";
import { safeInternalPath } from "@/lib/paths";

export default function FulfillmentChoicePage({ searchParams }: { searchParams: { next?: string } }) {
  const next = encodeURIComponent(safeInternalPath(searchParams.next, "/checkout"));

  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen px-6 py-12">
      <h1 className="font-display text-2xl mb-2 text-center">¿Cómo querés tu pedido?</h1>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 text-center mb-8 max-w-md mx-auto">
        Pickup o delivery. Si todavía no entraste, te vamos a pedir el correo justo después.
      </p>

      <div className="max-w-md mx-auto grid gap-4">
        <Link
          href={`/order/location?next=${next}`}
          className="rounded-md border border-[var(--border)] bg-[var(--card)] p-6 hover:border-clay transition-colors"
        >
          <p className="font-medium text-lg mb-1">Pickup</p>
          <p className="text-sm text-espresso-400 dark:text-espresso-100">
            Recogé tu pedido en una de nuestras sucursales
          </p>
        </Link>

        <Link
          href={`/order/address?next=${next}`}
          className="rounded-md border border-[var(--border)] bg-[var(--card)] p-6 hover:border-clay transition-colors"
        >
          <p className="font-medium text-lg mb-1">Delivery</p>
          <p className="text-sm text-espresso-400 dark:text-espresso-100">
            Te lo llevamos a tu dirección
          </p>
        </Link>
      </div>
    </div>
  );
}
