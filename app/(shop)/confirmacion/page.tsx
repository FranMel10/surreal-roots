import { redirect } from "next/navigation";
import { getOrderConfirmationByField } from "@/lib/orders/getOrderConfirmation";
import { OrderConfirmationView } from "@/components/checkout/OrderConfirmationView";

// Wompi redirige acá después del pago usando el Redirect URL configurado
// globalmente en su panel (no el urlRedirect que mandamos por API), y le
// agrega identificadorEnlaceComercio/idTransaccion como query params.
export default async function ConfirmacionSinIdPage({
  searchParams,
}: {
  searchParams: { identificadorEnlaceComercio?: string };
}) {
  const identificador = searchParams.identificadorEnlaceComercio;
  if (identificador?.startsWith("merch-")) {
    redirect(`/merch/confirmacion?identificador=${encodeURIComponent(identificador)}`);
  }
  const data = identificador
    ? await getOrderConfirmationByField("identificador_enlace_comercio", identificador)
    : null;

  if (!data) {
    return (
      <div className="px-6 py-12 max-w-md mx-auto text-center">
        <h1 className="font-display text-2xl mb-2">No encontramos tu pedido</h1>
        <p className="text-sm text-espresso-400 dark:text-espresso-100">
          Si ya hiciste el pago, escribinos por WhatsApp con tu comprobante y lo confirmamos a mano.
        </p>
      </div>
    );
  }

  return <OrderConfirmationView {...data} />;
}
