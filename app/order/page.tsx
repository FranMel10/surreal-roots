import Link from "next/link";
import { safeInternalPath } from "@/lib/paths";
import { OrderBackLink } from "@/components/order/OrderBackLink";
import { DeliveryNotice } from "@/components/order/DeliveryNotice";

export default function FulfillmentChoicePage({ searchParams }: { searchParams: { next?: string } }) {
  const next = encodeURIComponent(safeInternalPath(searchParams.next, "/checkout"));

  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen px-6 py-12">
      <OrderBackLink href="/portal" label="Volver al inicio" />
      <h1 className="font-display text-2xl mb-2 text-center">¿Cómo querés tu pedido?</h1>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 text-center mb-8 max-w-md mx-auto">
        Pickup / Recogida o delivery. Si todavía no entraste, te vamos a pedir el correo justo después.
      </p>

      <div className="max-w-md mx-auto grid gap-4">
        <Link
          href={`/order/location?next=${next}`}
          className="sr-lift rounded-[24px] border border-[var(--border)] bg-[var(--card)] p-6"
        >
          <p className="font-medium text-lg mb-1">Pickup / Recogida</p>
          <p className="text-sm text-espresso-400 dark:text-espresso-100">
            Recogé en una tienda asociada, o con Francisco
          </p>
        </Link>

        <Link
          href={`/order/address?next=${next}`}
          className="sr-lift rounded-[24px] border border-[var(--border)] bg-[var(--card)] p-6"
        >
          <p className="font-medium text-lg mb-1">Delivery</p>
          <p className="text-sm text-espresso-400 dark:text-espresso-100">
            Te lo llevamos a tu dirección
          </p>
        </Link>
        <DeliveryNotice />
      </div>
    </div>
  );
}
