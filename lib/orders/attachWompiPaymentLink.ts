import { crearEnlacePago } from "@/lib/wompi";
import type { createServiceClient } from "@/lib/supabase/server";

type ServiceClient = ReturnType<typeof createServiceClient>;

export async function attachWompiPaymentLink(
  supabase: ServiceClient,
  params: { orderId: string; total: number; origin: string; identificador: string }
): Promise<string> {
  const enlace = await crearEnlacePago({
    identificadorEnlaceComercio: params.identificador,
    monto: params.total,
    nombreProducto: "Pedido Surreal Roots Coffee",
    urlRedirect: `${params.origin}/confirmacion/${params.orderId}`,
    urlWebhook: `${params.origin}/api/webhooks/wompi`,
  });

  const { error } = await supabase
    .from("orders")
    .update({
      identificador_enlace_comercio: params.identificador,
      id_enlace_wompi: String(enlace.idEnlace),
      updated_at: new Date().toISOString(),
    })
    .eq("id", params.orderId);

  if (error) {
    throw new Error("No se pudo guardar el enlace de pago");
  }

  return enlace.urlEnlace;
}
