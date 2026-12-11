import { crearEnlacePago } from "@/lib/wompi";
import type { createServiceClient } from "@/lib/supabase/server";

type ServiceClient = ReturnType<typeof createServiceClient>;

export async function attachMerchPaymentLink(
  supabase: ServiceClient,
  params: { orderId: string; total: number; origin: string }
) {
  const identificador = `merch-${params.orderId}`;
  const enlace = await crearEnlacePago({
    identificadorEnlaceComercio: identificador,
    monto: Number(params.total.toFixed(2)),
    nombreProducto: "Surreal Merch",
    urlRedirect: `${params.origin}/merch/confirmacion/${params.orderId}`,
    urlWebhook: `${params.origin}/api/webhooks/wompi`,
  });

  const { error } = await supabase
    .from("merch_orders")
    .update({
      identificador_enlace_comercio: identificador,
      id_enlace_wompi: String(enlace.idEnlace),
      payment_reference: String(enlace.idEnlace),
    })
    .eq("id", params.orderId);

  if (error) {
    throw new Error("No se pudo guardar el enlace de pago");
  }

  return enlace.urlEnlace;
}
